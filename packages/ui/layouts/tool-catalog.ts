export interface ToolGuide {
  title: string;
  description: string;
  steps: string[];
  inputLocation?: "options" | "workspace";
  workspaceLabel?: string;
}

export const TOOL_GUIDES: Record<string, ToolGuide> = {
  "invoice-swift": {
    title: "Make an invoice",
    description:
      "Add your business, customer, and prices. Print the invoice or save it as a PDF.",
    steps: [
      "Enter your business and customer details.",
      "Add items, quantities, prices, and any tax.",
      "Choose Print or save PDF, then select Save as PDF in the print dialog.",
    ],
    inputLocation: "options",
    workspaceLabel: "Preview",
  },
  "brochure-builder": {
    title: "Make a brochure",
    description:
      "Create a folded brochure for a business, class, community group, or event.",
    steps: [
      "Choose a fold and paper size.",
      "Write the panels and add your images.",
      "Review both sides, then print. Test one sheet before printing a batch.",
    ],
    inputLocation: "options",
    workspaceLabel: "Preview",
  },
  "greeting-card": {
    title: "Make a greeting card",
    description:
      "Write a personal message and print a card you can fold at home.",
    steps: [
      "Choose your card size and fold.",
      "Edit the cover and inside message.",
      "Review both sides, then print and fold a test copy.",
    ],
    inputLocation: "options",
    workspaceLabel: "Preview",
  },
  "name-tent": {
    title: "Make table name cards",
    description:
      "Print folded name cards for classes, meetings, dinners, and events.",
    steps: [
      "Enter names and any extra details.",
      "Choose the paper size and appearance.",
      "Print, cut if needed, and fold each card.",
    ],
    inputLocation: "options",
    workspaceLabel: "Preview",
  },
  "jar-label-generator": {
    title: "Make jar and product labels",
    description:
      "Create a simple label for homemade gifts, jars, and small products.",
    steps: [
      "Enter a title and short description.",
      "Choose colors and text size.",
      "Print a test page. This layout is not an Avery sheet template.",
    ],
    inputLocation: "options",
    workspaceLabel: "Preview",
  },
  "label-creator": {
    title: "Make sheet labels",
    description:
      "Design address or product labels using an Avery sheet template.",
    steps: [
      "Choose the template number on your label packaging.",
      "Add text or a QR code. Optionally import a spreadsheet for different labels.",
      "Review the sheet, then print at 100% scale on a test page.",
    ],
    inputLocation: "options",
    workspaceLabel: "Preview",
  },
  "sign-generator": {
    title: "Make a printable sign",
    description:
      "Create a clear notice, direction, or warning sign for your space.",
    steps: [
      "Choose a sign style and paper size.",
      "Write a short heading and message.",
      "Review the result, then print. Check any safety requirements before use.",
    ],
    inputLocation: "options",
    workspaceLabel: "Preview",
  },
  "excel-scrubber": {
    title: "Clean a spreadsheet",
    description:
      "Remove extra spaces, duplicate rows, and other clutter from Excel or CSV files.",
    steps: [
      "Open an Excel or CSV file.",
      "Choose the cleaning options and review the table.",
      "Download a cleaned copy and check it before replacing your original.",
    ],
  },
  "string-integrity-preserver": {
    title: "Keep Excel numbers as text",
    description:
      "Protect ZIP codes, IDs, and long numbers from unwanted Excel conversions.",
    steps: [
      "Paste or open your data.",
      "Choose the columns that should stay as text.",
      "Export the result and verify that leading zeros and long numbers are intact.",
    ],
  },
  "delimiter-matrix": {
    title: "Convert separated lists",
    description:
      "Change commas, tabs, semicolons, or pipes into the format you need.",
    steps: [
      "Paste a separated list.",
      "Choose the input separator and output format.",
      "Review the result, then copy or download it.",
    ],
  },
  "table-tuner": {
    title: "Convert a table",
    description: "Turn pasted table data into Markdown, JSON, or HTML.",
    steps: [
      "Paste CSV data or a table copied from a spreadsheet.",
      "Choose Markdown, JSON, or HTML.",
      "Review and copy the converted table.",
    ],
    inputLocation: "options",
    workspaceLabel: "Result",
  },
  "visual-style-purger": {
    title: "Remove text formatting",
    description: "Remove unwanted fonts, colors, and sizes from copied text.",
    steps: [
      "Paste your formatted text.",
      "Choose what formatting to remove.",
      "Review the plain text and copy the result.",
    ],
  },
  "data-payload-sanitizer": {
    title: "Remove hidden Word formatting",
    description:
      "Clean up formatting code left behind when copying from Word or a webpage.",
    steps: [
      "Paste text that contains unwanted formatting code.",
      "Choose the cleanup options.",
      "Review the cleaned text, then copy it.",
    ],
  },
  "whitespace-compressor": {
    title: "Clean up spaces and line breaks",
    description:
      "Remove extra spaces, empty lines, and invisible characters from text.",
    steps: [
      "Paste your text or choose Try an example.",
      "Choose which spaces and line breaks to remove.",
      "Review the result and choose Copy result.",
    ],
  },
  "list-unbreaker": {
    title: "Tidy a bulleted list",
    description:
      "Make copied lists easier to read with consistent bullets and spacing.",
    steps: [
      "Paste your list.",
      "Choose the bullet and spacing options.",
      "Review the tidied list and copy the result.",
    ],
  },
  "word-formatter": {
    title: "Format a document",
    description:
      "Turn pasted text or a Word file into a styled document you can download.",
    steps: [
      "Paste text or open a .docx file.",
      "Add an optional title and choose a document style.",
      "Download a Word document or the plain text as a Markdown file.",
    ],
  },
  "case-engine": {
    title: "Change text capitalization",
    description:
      "Switch text to sentence case, title case, UPPERCASE, or lowercase.",
    steps: [
      "Paste your text.",
      "Choose a capitalization style. Code formats are also available.",
      "Review the result and copy it.",
    ],
  },
  "pattern-replacer": {
    title: "Find and replace text",
    description: "Replace words or repeated patterns across a block of text.",
    steps: [
      "Paste the text you want to edit.",
      "Enter what to find and its replacement. Use regex only if you need a pattern.",
      "Review the changes and copy the result.",
    ],
  },
  "qr-generator": {
    title: "Make a QR code or barcode",
    description: "Create a scannable code for a website, contact, or product.",
    steps: [
      "Choose a QR code or barcode and enter its content.",
      "Adjust the appearance while keeping strong contrast.",
      "Download the code and test it with a scanner before sharing.",
    ],
    inputLocation: "options",
    workspaceLabel: "Preview",
  },
  "pixel-pruner": {
    title: "Resize and compress an image",
    description:
      "Make photos and images smaller for websites, email, and everyday sharing.",
    steps: [
      "Open an image from your device.",
      "Choose the size, file type, and quality.",
      "Compare the preview and download the new image.",
    ],
  },
  "signature-smith": {
    title: "Make a branded email signature",
    description:
      "Create an email signature with a logo, brand colors, and contact details.",
    steps: [
      "Enter your contact details and brand information.",
      "Choose a layout and review the signature.",
      "Copy the signature into your email app settings and send yourself a test email.",
    ],
    inputLocation: "options",
    workspaceLabel: "Preview",
  },
  "signature-generator": {
    title: "Make a simple email signature",
    description:
      "Create a clean email signature with your name, role, and contact links.",
    steps: [
      "Enter the contact details you want to share.",
      "Choose a layout and review the result.",
      "Copy the signature into your email app settings and send yourself a test email.",
    ],
    inputLocation: "options",
    workspaceLabel: "Preview",
  },
  "zone-zapper": {
    title: "Compare time zones",
    description:
      "Find a meeting time that works for people in different cities.",
    steps: [
      "Add up to four cities.",
      "Move the time slider for the first city.",
      "Compare local dates and times. Work hours are shown as 9 AM to 5 PM.",
    ],
    inputLocation: "options",
    workspaceLabel: "Result",
  },
  "team-taggler": {
    title: "Pick a name or make teams",
    description:
      "Choose a name at random or split a list into balanced groups.",
    steps: [
      "Enter one name per line.",
      "Choose Pick a name or Make teams.",
      "Run the selection and copy the result. Each line counts as one entry.",
    ],
  },
  "link-unlinker": {
    title: "Remove tracking from links",
    description:
      "Clean tracking parameters from URLs or turn linked text into plain text.",
    steps: [
      "Paste your links or linked text.",
      "Choose whether to clean URLs, remove links, or extract them.",
      "Review the result and copy it.",
    ],
  },
};
