# RK-Fonty (Arabic Font Tester Pro)

Arabic Font Tester Pro is a powerful web-based tool designed for testing, analyzing, and visualizing Arabic variable and static fonts directly in the browser. It serves type designers, developers, and typographers by providing a comprehensive suite of inspection features. Key Features: Advanced Font Support: Supports both static (TTF, OTF, WOFF) and variable fonts, automatically detecting and generating UI controls for variable axes (Weight, Width, Slant, etc.) and OpenType features (Ligatures, Alternates, Stylistic Sets). Rich Text Editing & Preview: Includes a responsive text editor with RTL support, offering preset texts (Title, Paragraph, Poetry) and real-time formatting (Size, Line Height, Letter Spacing, Alignment). Interactive Visualization Modes: Editor: Free-form text testing. Size Ladders (Waterfall): Displays text at cascading sizes to check legibility. Presentation: Showcases the font in a polished, poster-like format. Glyph Grid: A complete character map inspector showing GID, Unicode, and glyph preview. Deep Font Inspection: Font Info: Detailed metadata viewer extracting core identification (Family, Version, Vendor), legal info (Copyright, License), and technical metrics (Ascender, Descender, UnitsPerEm) directly from the font file tables. Font Source: Tree view of the raw OpenType tables for technical debugging. Modern UI/UX: Built with React and Tailwind CSS, featuring a clean, split-pane interface that adapts to mobile and desktop, with draggable panels, custom sliders, and a color picker for foreground/background testing.

## Installation and Local Setup

To run this project on your local machine, please follow these steps:

**Prerequisites:** [Node.js](https://nodejs.org/)

1.  **Install Packages:**
    Open the terminal in the project folder and run the following command to install all required packages.
    ```bash
    npm install
    ```

2.  **Run the App:**
    After the installation is complete, run the following command to start the local development server.
    ```bash
    npm run dev
    ```

3.  **Open the App in the Browser:**
    The previous command will run the app on a local address. Open your web browser and navigate to the address shown in the terminal (usually `http://localhost:5173`).