# SignBridge Model 1

> **This checkout is the frontend-only implementation.** The ASL recognition API, JSL recognition API, and ML model files are not bundled in this repository. The Studio provides ASL status and JSL unavailability honestly until separate backend integration is supplied.

> **Sign Language Recognition Platform** — Bridging communication barriers between deaf and hearing communities through computer vision and machine learning.

[![Version](https://img.shields.io/badge/version-1.0.0--alpha-blue.svg)]()
[![License](https://img.shields.io/badge/license-MIT-green.svg)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)]()
[![React](https://img.shields.io/badge/React-18.2-blue.svg)]()
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-green.svg)]()
[![Python](https://img.shields.io/badge/Python-3.11+-yellow.svg)]()
[![TensorFlow](https://img.shields.io/badge/TensorFlow-2.15-orange.svg)]()

---

## Overview

SignBridge is an accessibility technology platform that uses computer vision and machine learning to recognize American Sign Language (ASL) through a camera and convert recognized signs into readable text.

### Current Status: **Model 1 Alpha**

This is the foundational release establishing the complete infrastructure for sign language recognition:

- ✅ **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- ✅ **Backend**: FastAPI + Python 3.11+ with Pydantic v2
- ✅ **Computer Vision**: MediaPipe hand tracking (21 landmarks/hand)
- ✅ **ML Pipeline**: TensorFlow/Keras model integration (modular, hot-swappable)
- ✅ **Real-time Processing**: 1 FPS frame sampling, stability filtering
- ✅ **Accessibility**: WCAG 2.1 AA compliant, keyboard navigation, screen readers
- ✅ **Design System**: Custom cursor, animations, responsive design

### What Works Today

| Feature | Status |
|---------|--------|
| Camera access & permission handling | ✅ Complete |
| MediaPipe hand landmark detection | ✅ Complete |
| Real-time video feed with overlay | ✅ Complete |
| ASL/JSL language selection | ✅ Complete |
| JSL recognition availability state | ✅ Complete (honest unavailable state) |
| Backend API with FastAPI | ✅ Complete |
| Model status & health endpoints | ✅ Complete |
| Translation history management | ✅ Complete |
| Keyboard navigation & screen reader support | ✅ Complete |
| Responsive design (mobile/desktop) | ✅ Complete |
| **ASL Alphabet Model (A-Z)** | 🔄 **Training in Progress** |

---

## Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.11+
- **Camera** (720p minimum, 30 FPS)
- **Modern browser** (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

### 1. Clone and Install Frontend

```bash
cd frontend
npm install
```

### 2. Set Up Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Configure Environment

```bash
# From project root
cp .env.example .env
# Edit .env if needed (defaults work for local development)
```

### 4. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 5. Open Application

Navigate to **http://localhost:3000**

- **Home**: Landing page with project overview
- **Translate**: Translation Studio (camera required)
- **About**: Mission and approach
- **Technology**: Architecture deep-dive
- **Documentation**: Complete usage guide

---

## Project Structure

```
signbridge/
├── frontend/                    # React + TypeScript Application
│   ├── public/                  # Static assets
│   ├── src/
│   │   ├── assets/              # Images, fonts
│   │   ├── components/          # Reusable UI components
│   │   │   ├── ui/              # Base components (Button, Card, Input, etc.)
│   │   │   └── layout/          # Layout components (Navbar, Footer)
│   │   ├── hooks/               # Custom React hooks
│   │   │   ├── useCamera.ts     # Camera management
│   │   │   ├── useRecognition.ts # Recognition state
│   │   │   └── useCustomCursor.ts # Custom cursor
│   │   ├── pages/               # Page components
│   │   │   ├── Home.tsx
│   │   │   ├── Translate.tsx
│   │   │   ├── About.tsx
│   │   │   ├── Technology.tsx
│   │   │   └── Documentation.tsx
│   │   ├── services/            # API communication
│   │   ├── types/               # TypeScript definitions
│   │   ├── styles/              # Global styles, Tailwind
│   │   └── utils/               # Utility functions
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── backend/                     # FastAPI + Python Backend
│   ├── app/
│   │   ├── api/                 # API layer
│   │   │   ├── routes.py        # Endpoint definitions
│   │   │   └── schemas.py       # Pydantic models
│   │   ├── core/                # Configuration
│   │   │   └── config.py        # Settings management
│   │   ├── recognition/         # Recognition pipeline
│   │   │   └── service.py       # MediaPipe + TensorFlow
│   │   └── main.py              # FastAPI application
│   └── requirements.txt
│
├── documentation/               # Additional documentation
├── .env.example                 # Environment template
├── .gitignore
└── README.md
```

---

## Architecture

### Recognition Pipeline

```
Camera Input → Frame Sampling → Hand Detection → Feature Extraction → Model Inference → Stability Filter → Text Output
     │              │               │                  │                  │                  │               │
  getUserMedia   1 FPS JPEG      MediaPipe         Wrist-normalized   TensorFlow/Keras    N-frame         Frontend
  (30 FPS)       base64          21 landmarks      63-dim vector       (A-Z classes)     consistency      state
```

### Technology Stack

**Frontend:**
- React 18 with TypeScript (strict mode)
- Vite for build tooling and HMR
- Tailwind CSS with custom design tokens
- Framer Motion for animations
- Lucide React for icons

**Backend:**
- FastAPI with automatic OpenAPI docs
- Pydantic v2 for validation
- Uvicorn ASGI server

**Machine Learning:**
- MediaPipe Hands for landmark detection
- TensorFlow/Keras for classification
- OpenCV for image preprocessing
- NumPy for numerical operations

---

## API Reference

### Base URL
```
http://localhost:8000/api
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | System health check |
| `GET` | `/model/status` | Model availability & supported signs |
| `POST` | `/recognize` | Sign recognition inference |
| `POST` | `/model/reload` | Reload model from disk |
| `GET` | `/info` | Application information |

### Recognition Request

```bash
curl -X POST http://localhost:8000/api/recognize \
  -H "Content-Type: application/json" \
  -d '{
    "image": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ...",
    "timestamp": 1700000000000
  }'
```

### Response

```json
{
  "predictions": [
    {"sign": "A", "confidence": 0.942},
    {"sign": "B", "confidence": 0.031}
  ],
  "processing_time": 42.3
}
```

### Interactive Documentation

Visit **http://localhost:8000/docs** for Swagger UI.

---

## Development

### Frontend Commands

```bash
cd frontend

# Development server
npm run dev

# Type checking
npm run lint

# Production build
npm run build

# Preview production build
npm run preview
```

### Backend Commands

```bash
cd backend
source venv/bin/activate

# Development server with hot reload
uvicorn app.main:app --reload --port 8000

# Production server
uvicorn app.main:app --host 0.0.0.0 --port 8000

# Run tests (when available)
pytest
```

### Adding a New Model

1. Train your TensorFlow/Keras model
2. Save as `.keras` format
3. Place in `backend/models/`
4. Update `MODEL_PATH` in `.env`
5. Restart backend or call `POST /api/model/reload`

The recognition service automatically adapts to the model's output classes.

---

## Accessibility

SignBridge is built with accessibility as a **core requirement**, not an afterthought:

- **WCAG 2.1 AA** compliant color contrast
- **Semantic HTML** with proper heading hierarchy
- **Keyboard navigation** for all interactive elements
- **Screen reader** announcements for status changes
- **Reduced motion** support via `prefers-reduced-motion`
- **Focus indicators** visible on all interactive elements
- **ARIA labels** on icon-only buttons
- **Text alternatives** for all visual information

---

## Privacy

- **No video storage** — frames processed in memory only
- **No user tracking** — no analytics, no cookies
- **Local processing option** — run backend on your machine
- **Camera data** — only base64 JPEG frames sent to inference endpoint
- **HTTPS required** for camera access in production

---

## Known Limitations (Alpha)

| Limitation | Impact | Workaround |
|------------|--------|------------|
| Model not yet trained | No actual recognition | Infrastructure ready; demo preview available |
| Single-hand only | Two-handed signs unsupported | Fingerspelling uses one hand |
| Lighting sensitivity | Low light reduces accuracy | Use front-facing lighting |
| Background clutter | Complex backgrounds confuse detection | Plain background recommended |
| No offline support | Requires backend API | Run backend locally |
| ASL only | Other sign languages unsupported | Architecture supports multi-language |

---

## Roadmap

| Phase | Target | Description |
|-------|--------|-------------|
| **1** | Model 1 | ASL Alphabet Recognition (A-Z) — *In Progress* |
| **2** | Model 2 | Individual Sign Recognition (100+ words) |
| **3** | Model 3 | Word-Level Recognition |
| **4** | Model 4 | Sentence Translation |
| **5** | Model 5 | Real-time Conversation Mode |

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run type checks and tests
5. Submit a pull request

### Development Guidelines

- **TypeScript strict mode** — no `any` without justification
- **Python type hints** — all functions annotated
- **Accessibility first** — every UI change tested with screen reader
- **Performance budgets** — JS < 100KB gzipped, 60 FPS animations
- **Privacy by default** — no data collection without explicit consent

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

## Acknowledgments

- **MediaPipe** team for hand tracking
- **TensorFlow** team for ML framework
- **Deaf community** consultants and advisors
- **Accessibility advocates** for guidance

---

## Support

- **Documentation**: `/documentation` page in app
- **Issues**: GitHub Issues
- **Discussions**: GitHub Discussions
- **Email**: hello@signbridge.ai

---

**Built with care for the accessibility community.** 🤟
