# Avenor Website

Responsive, frontend-only web companion for the Avenor mobile app. The screens use local sample data; there is no API or authentication connection yet.

## Project structure

```text
src/
├── App.tsx                 # App shell and route configuration
├── main.tsx                # React entry point
├── styles.css              # Global theme and responsive styling
├── components/
│   ├── layout/             # Sidebar and top bar
│   ├── ui/                 # Shared headings, metrics, and tables
│   └── EntryModal.tsx      # Sale and expense entry modal
├── data/
│   └── mockData.ts         # Demo business data and formatters
└── pages/                  # One page component per route
    └── LandingPage.tsx     # Public landing page at /
```

The landing page is `/`. Its **Enter app** links open the existing business workspace at `/app`.

## Run locally

```sh
npm install
npm run dev
```

## Stack

- React + TypeScript + Vite
- React Router
- Tailwind CSS 4 + DaisyUI
- Recharts and Lucide icons

## AI tools and APIs

OpenAI Codex was used to review and update this repository's README and add its license. The application does not integrate with AI tools or AI APIs.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
