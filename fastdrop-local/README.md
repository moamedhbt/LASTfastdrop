# FastDrop - Local Development Setup

A modern delivery management application built with React, TypeScript, and Supabase.

## Features

- 🎨 Modern UI with Tailwind CSS and Radix UI components
- 🔐 Authentication with Supabase and Firebase
- 📱 Mobile-responsive design
- 👥 Role-based access (Customer, Rider, Admin)
- 🚀 Real-time delivery tracking
- 📊 Dashboard and analytics

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **UI Framework**: Tailwind CSS, Radix UI
- **Backend**: Supabase (Database, Auth, Real-time)
- **Authentication**: Supabase Auth + Firebase
- **Build Tool**: Vite
- **Package Manager**: npm

## Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Modern web browser

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   # or
   npm start
   ```

3. **Open your browser:**
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Configuration

### Environment Variables

The app is configured with these environment variables (already set in `.env`):

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
```

### Database Setup

The Supabase database includes these tables:
- `profiles` - User profiles and roles
- `deliveries` - Delivery requests
- `delivery_events` - Delivery history/audit

## Project Structure

```
src/
├── components/          # React components
│   ├── auth/           # Authentication components
│   ├── CustomerInterface.tsx
│   ├── RiderInterface.tsx
│   └── RoleSelection.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx
├── hooks/              # Custom React hooks
├── lib/                # Utility libraries
│   ├── supabase.ts     # Supabase client
│   ├── firebase.ts     # Firebase config
│   └── utils.ts        # Utility functions
├── App.tsx             # Main app component
├── main.tsx            # App entry point
└── index.css           # Global styles

public/                 # Static assets
supabase/              # Database migrations and functions
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## User Roles

### Customer
- Create delivery requests
- Track delivery status
- View delivery history

### Rider
- View available deliveries
- Accept/decline delivery requests
- Update delivery status
- Manage delivery history

### Admin
- View all deliveries and users
- Manage system settings
- Analytics dashboard (coming soon)

## Development

### Code Style
- ESLint configuration included
- TypeScript strict mode
- Component-based architecture
- Custom hooks for business logic

### State Management
- React Context for authentication
- Supabase for real-time data
- Local state for UI interactions

## Deployment

### Build for Production
```bash
npm run build
```

### Deploy Options
- **Netlify**: Connect GitHub repo, set build command to `npm run build`
- **Vercel**: Connect GitHub repo, auto-detects Vite
- **GitHub Pages**: Use GitHub Actions workflow
- **Firebase Hosting**: Use Firebase CLI

## Troubleshooting

### Common Issues

1. **Environment variables not loading**
   - Ensure `.env` file exists in project root
   - Restart development server after changes

2. **Supabase connection issues**
   - Check `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
   - Verify Supabase project is active

3. **Build errors**
   - Run `npm install` to ensure dependencies are installed
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`

## Support

For issues and questions:
1. Check this README
2. Review console errors
3. Verify environment configuration
4. Check Supabase dashboard for database issues

---

**FastDrop** - Streamlined delivery management for modern businesses.