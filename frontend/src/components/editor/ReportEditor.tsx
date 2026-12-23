import { useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import { Node, mergeAttributes } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";

import {
  TextStyle,
  FontFamily,
  FontSize,
  Color,
} from "@tiptap/extension-text-style";

import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Undo2,
  Redo2,
  Download,
  ImagePlus,
  Plus,
  Trash2,
} from "lucide-react";

import "./ReportEditor.css";

// =========================================
// CUSTOM REPORT IMAGE NODE
// =========================================

const ReportImage = Node.create({
  name: "reportImage",

  group: "block",

  atom: true,

  selectable: true,

  addAttributes() {
    return {
      src: {
        default: null,
      },
      caption: {
        default: "Add image caption",
      },
      imageNumber: {
        default: 1,
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'figure[data-type="report-image"]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const { src, caption, imageNumber, ...otherAttributes } = HTMLAttributes;

    return [
      "figure",
      mergeAttributes(otherAttributes, {
        "data-type": "report-image",
        class: "report-image-block",
      }),

      src
        ? [
            "img",
            {
              src,
              alt: caption || "Report image",
            },
          ]
        : [
            "div",
            {
              class: "report-image-empty",
            },
            "Select this block and choose an image",
          ],

      ["figcaption", {}, caption || `Figure ${imageNumber}`],
    ];
  },
});

// =========================================
// COMPONENT PROPS
// =========================================

interface ReportEditorProps {
  initialContent?: string;
  onChange?: (content: string) => void;
}

// =========================================
// REPORT EDITOR
// =========================================

function ReportEditor({
  initialContent = "<h1>Project Report</h1><p>Start writing your report here...</p>",
  onChange,
}: ReportEditorProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [placeholderCount, setPlaceholderCount] = useState(1);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      FontFamily,
      FontSize,
      Color,
      ReportImage,
    ],

    content: initialContent,

    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },

    editorProps: {
      attributes: {
        class: "report-editor-content",
        spellcheck: "true",
        "aria-label": "Editable academic project report",
      },
    },
  });

  if (!editor) return null;

  // =========================================
  // FONT FAMILY
  // =========================================

  const handleFontFamily = (font: string) => {
    if (!font) {
      editor.chain().focus().unsetFontFamily().run();
      return;
    }

    editor.chain().focus().setFontFamily(font).run();
  };

  // =========================================
  // FONT SIZE
  // =========================================

  const handleFontSize = (size: string) => {
    if (!size) {
      editor.chain().focus().unsetFontSize().run();
      return;
    }

    editor.chain().focus().setFontSize(size).run();
  };

  // =========================================
  // TEXT COLOR
  // =========================================

  const handleTextColor = (color: string) => {
    editor.chain().focus().setColor(color).run();
  };

  // =========================================
  // COUNT EXISTING IMAGE BLOCKS
  // =========================================

  const getImageCount = () => {
    let count = 0;

    editor.state.doc.descendants((node) => {
      if (node.type.name === "reportImage") {
        count++;
      }
    });

    return count;
  };

  // =========================================
  // ADD IMAGE PLACEHOLDERS
  // =========================================

  const handleAddPlaceholders = () => {
    const count = Math.min(20, Math.max(1, Number(placeholderCount) || 1));

    const startingNumber = getImageCount() + 1;

    const placeholders = Array.from({ length: count }, (_, index) => ({
      type: "reportImage",
      attrs: {
        src: null,
        caption: `Figure ${startingNumber + index}: Add caption`,
        imageNumber: startingNumber + index,
      },
    }));

    editor
      .chain()
      .focus()
      .insertContentAt(editor.state.doc.content.size, placeholders)
      .run();
  };

  // =========================================
  // OPEN IMAGE SELECTOR
  // =========================================

  const handleChooseImage = () => {
    imageInputRef.current?.click();
  };

  // =========================================
  // UPLOAD AND INSERT IMAGE
  // =========================================

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    if (files.length === 0) return;

    const validFiles = files.filter((file) => {
      const validType = ["image/png", "image/jpeg"].includes(file.type);

      const validSize = file.size <= 10 * 1024 * 1024;

      return validType && validSize;
    });

    if (validFiles.length !== files.length) {
      alert(
        "Only PNG and JPG images smaller than 10 MB are supported. Invalid files were skipped.",
      );
    }

    if (validFiles.length === 0) {
      event.target.value = "";
      return;
    }

    const uploadFiles = async () => {
      for (const file of validFiles) {
        const imageData = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();

          reader.onload = () => {
            if (typeof reader.result === "string") {
              resolve(reader.result);
            } else {
              reject(new Error("Unable to read image."));
            }
          };

          reader.onerror = () => {
            reject(new Error("Unable to read image."));
          };

          reader.readAsDataURL(file);
        });

        const imageNumber = getImageCount() + 1;

        if (editor.isActive("reportImage")) {
          editor
            .chain()
            .focus()
            .updateAttributes("reportImage", {
              src: imageData,
              caption: `Figure ${imageNumber}: Add caption`,
              imageNumber,
            })
            .run();
        } else {
          editor
            .chain()
            .focus()
            .insertContent({
              type: "reportImage",
              attrs: {
                src: imageData,
                caption: `Figure ${imageNumber}: Add caption`,
                imageNumber,
              },
            })
            .run();
        }
      }
    };

    uploadFiles().catch(() => {
      alert("Unable to upload an image. Please try again.");
    });

    event.target.value = "";
  };

  // =========================================
  // REMOVE SELECTED IMAGE
  // =========================================

  const handleRemoveImage = () => {
    if (!editor.isActive("reportImage")) {
      alert("Please select an image or placeholder first.");
      return;
    }

    editor.chain().focus().deleteSelection().run();
  };

  // =========================================
  // PDF EXPORT
  // =========================================

  const handleExportPDF = () => {
    const reportHTML = editor.getHTML();

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Please allow pop-ups to export your PDF.");
      return;
    }

    const printStyles = `
      @page {
        size: A4 portrait;
        margin: 22mm 22mm 20mm;
      }

      * {
        box-sizing: border-box;
      }

      html, body {
        margin: 0;
        padding: 0;
        background: white;
      }

      body {
        color: #263238;
        font-family: "Times New Roman", serif;
        font-size: 12pt;
        line-height: 1.7;
      }

      .report-content {
        width: 100%;
      }

      h1, h2, h3 {
        font-family: "Times New Roman", serif;
        color: #17365d;
        break-after: avoid;
        page-break-after: avoid;
      }

      /*
        Every heading after the first report element
        begins on a fresh PDF page.
      */

      .report-content > h1:not(:first-child),
      .report-content > h2:not(:first-child),
      .report-content > h3:not(:first-child) {
        break-before: page;
        page-break-before: always;
      }

      h1 {
        font-size: 25pt;
        text-align: center;
      }

      h2 {
        font-size: 18pt;
        text-align: center;
        margin: 20px 0;
      }

      h3 {
        font-size: 15pt;
      }

      p {
        text-align: justify;
        text-justify: inter-word;
        margin: 0 0 13pt;
        overflow-wrap: normal;
        word-break: normal;
        orphans: 3;
        widows: 3;
      }

      ul, ol {
        padding-left: 28px;
      }

      li {
        text-align: left;
        margin-bottom: 5pt;
      }

      strong {
        font-weight: bold;
      }

      u {
        text-decoration: underline;
      }

      .report-content > :nth-child(-n+12) {
        text-align: center;
      }

      .report-content > h2:nth-child(1),
      .report-content > h2:nth-child(5) {
        color: #17365d;
        font-size: 21pt;
        margin: 22pt 0;
      }

      .report-content > h1:nth-child(7) {
        color: #17365d;
        font-size: 25pt;
        margin: 35pt 0;
        border-top: 2px solid #c49a43;
        border-bottom: 2px solid #c49a43;
        padding: 14pt 0;
      }

      .report-content > p:nth-child(9),
      .report-content > p:nth-child(10) {
        font-weight: bold;
        font-size: 14pt;
      }

      .report-content > h3:nth-child(12) {
        color: #17365d;
        font-size: 17pt;
        margin-top: 25pt;
      }

      .report-content > hr {
        display: block;
        height: 0;
        border: 0;
        margin: 0;
        padding: 0;
        break-after: page;
        page-break-after: always;
      }

      .report-content > hr:last-child {
        display: none;
      }

      .report-image-block {
        width: 100%;
        margin: 22pt auto;
        text-align: center;
        break-inside: avoid;
        page-break-inside: avoid;
      }

      .report-image-block img {
        display: block;
        max-width: 100%;
        max-height: 220mm;
        width: auto;
        height: auto;
        object-fit: contain;
        margin: 0 auto;
      }

      .report-image-block figcaption {
        margin-top: 8pt;
        font-size: 11pt;
        text-align: center;
        font-style: italic;
      }

      .report-image-empty,
      .report-image-block:has(.report-image-empty) {
        display: none !important;
      }

      @media screen {
        body {
          max-width: 210mm;
          margin: 20px auto;
          padding: 22mm;
          box-shadow: 0 0 12px #cccccc;
        }
      }
    `;

    printWindow.document.open();

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Academic Project Report</title>
          <style>${printStyles}</style>
        </head>
        <body>
          <main class="report-content">
            ${reportHTML}
          </main>
        </body>
      </html>
    `);

    printWindow.document.close();

    // Wait for uploaded images before opening print dialog.
    const waitForImages = async () => {
      const images = Array.from(printWindow.document.images);

      await Promise.all(
        images.map((image) => {
          if (image.complete) {
            return Promise.resolve();
          }

          return new Promise<void>((resolve) => {
            image.onload = () => resolve();
            image.onerror = () => resolve();
          });
        }),
      );

      if (!printWindow.closed) {
        printWindow.focus();
        printWindow.print();
      }
    };

    printWindow.onload = () => {
      waitForImages();
    };

    // Fallback for browsers that have already fired load.
    printWindow.setTimeout(() => {
      if (!printWindow.closed) {
        waitForImages();
      }
    }, 1000);
  };

  // =========================================
  // FORMATTING TOOLBAR BUTTONS
  // =========================================

  const toolbarButtons = [
    {
      label: "Bold",
      icon: <Bold size={17} />,
      action: () => editor.chain().focus().toggleBold().run(),
      active: editor.isActive("bold"),
    },
    {
      label: "Italic",
      icon: <Italic size={17} />,
      action: () => editor.chain().focus().toggleItalic().run(),
      active: editor.isActive("italic"),
    },
    {
      label: "Underline",
      icon: <UnderlineIcon size={17} />,
      action: () => editor.chain().focus().toggleUnderline().run(),
      active: editor.isActive("underline"),
    },
    {
      label: "Heading 1",
      icon: <Heading1 size={18} />,
      action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      active: editor.isActive("heading", { level: 1 }),
    },
    {
      label: "Heading 2",
      icon: <Heading2 size={18} />,
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      active: editor.isActive("heading", { level: 2 }),
    },
    {
      label: "Bullet list",
      icon: <List size={18} />,
      action: () => editor.chain().focus().toggleBulletList().run(),
      active: editor.isActive("bulletList"),
    },
    {
      label: "Numbered list",
      icon: <ListOrdered size={18} />,
      action: () => editor.chain().focus().toggleOrderedList().run(),
      active: editor.isActive("orderedList"),
    },
    {
      label: "Undo",
      icon: <Undo2 size={17} />,
      action: () => editor.chain().focus().undo().run(),
      active: false,
    },
    {
      label: "Redo",
      icon: <Redo2 size={17} />,
      action: () => editor.chain().focus().redo().run(),
      active: false,
    },
  ];

  // =========================================
  // UI
  // =========================================

  return (
    <section className="report-editor-panel">
      <div className="report-editor-heading">
        <div>
          <span className="eyebrow">ACADEMIC DOCUMENT</span>
          <h2>Report Editor</h2>
          <p>Edit and format your academic report content.</p>
        </div>

        <button
          type="button"
          className="editor-export-btn"
          onClick={handleExportPDF}
        >
          <Download size={17} />
          Export PDF
        </button>
      </div>

      {/* FORMATTING TOOLBAR */}

      <div
        className="report-editor-toolbar"
        role="toolbar"
        aria-label="Report formatting tools"
      >
        <select
          className="editor-select"
          aria-label="Font family"
          defaultValue=""
          onChange={(e) => handleFontFamily(e.target.value)}
        >
          <option value="" disabled>
            Font Family
          </option>
          <option value="Times New Roman">Times New Roman</option>
          <option value="Arial">Arial</option>
          <option value="Georgia">Georgia</option>
          <option value="Calibri">Calibri</option>
          <option value="Verdana">Verdana</option>
          <option value="Courier New">Courier New</option>
        </select>

        <select
          className="editor-select editor-size-select"
          aria-label="Font size"
          defaultValue=""
          onChange={(e) => handleFontSize(e.target.value)}
        >
          <option value="" disabled>
            Size
          </option>
          <option value="12px">9 pt</option>
          <option value="14px">10.5 pt</option>
          <option value="16px">12 pt</option>
          <option value="18px">13.5 pt</option>
          <option value="20px">15 pt</option>
          <option value="24px">18 pt</option>
          <option value="32px">24 pt</option>
          <option value="40px">30 pt</option>
        </select>

        <label className="editor-color-control" title="Choose text colour">
          <span>Color</span>
          <input
            type="color"
            aria-label="Text colour"
            defaultValue="#17365d"
            onChange={(e) => handleTextColor(e.target.value)}
          />
        </label>

        <span className="toolbar-divider" />

        {toolbarButtons.map((button) => (
          <button
            key={button.label}
            type="button"
            title={button.label}
            aria-label={button.label}
            aria-pressed={button.active}
            className={`editor-tool ${button.active ? "active" : ""}`}
            onClick={button.action}
          >
            {button.icon}
          </button>
        ))}

        <span className="toolbar-divider" />

        {/* IMAGE UPLOAD BUTTON */}

        <button
          type="button"
          className="editor-tool"
          title="Choose or replace image"
          aria-label="Choose image"
          onClick={handleChooseImage}
        >
          <ImagePlus size={18} />
        </button>

        {/* IMAGE PLACEHOLDER COUNT */}

        <label className="editor-image-count">
          Images
          <input
            type="number"
            min="1"
            max="20"
            value={placeholderCount}
            onChange={(e) =>
              setPlaceholderCount(
                Math.min(20, Math.max(1, Number(e.target.value))),
              )
            }
            aria-label="Number of image placeholders"
          />
        </label>

        <button
          type="button"
          className="editor-tool"
          title="Add selected number of image placeholders"
          aria-label="Add image placeholders"
          onClick={handleAddPlaceholders}
        >
          <Plus size={18} />
        </button>

        {/* REMOVE SELECTED IMAGE */}

        <button
          type="button"
          className="editor-tool"
          title="Remove selected image or placeholder"
          aria-label="Remove selected image"
          onClick={handleRemoveImage}
        >
          <Trash2 size={18} />
        </button>

        <input
          ref={imageInputRef}
          type="file"
          accept="image/png,image/jpeg"
          multiple
          hidden
          onChange={handleImageUpload}
        />
      </div>

      {/* DOCUMENT WORKSPACE */}

      <div className="report-editor-workspace">
        <div className="report-editor-paper">
          <EditorContent editor={editor} />
        </div>
      </div>
    </section>
  );
}

export default ReportEditor;
