# Gallery Asia - Furniture E-commerce Platform

## Overview

Gallery Asia is a luxury furniture e-commerce platform specializing in premium furniture and interior design solutions. The application features product catalogs organized by room categories (bedroom, hallway, living room, bathroom), a consultation booking system, and a WhatsApp-based ordering workflow. The platform emphasizes sophisticated design aesthetics inspired by high-end furniture retailers like West Elm and CB2.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript for component-based UI development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TailwindCSS for utility-first styling with custom design system
- Radix UI for accessible, unstyled component primitives
- Shadcn/ui for pre-built component library with consistent design patterns

**Design System:**
- Custom color palette with deep charcoal, warm white, and rich gold accent colors
- Typography hierarchy using Playfair Display (serif) for headings and Inter (sans-serif) for body text
- Consistent spacing system based on Tailwind's 4px increments
- Component-based architecture with reusable UI components

**State Management:**
- React Context API for cart state management
- TanStack Query for server state management and caching
- React Hook Form with Zod validation for form handling

**Key Features:**
- Product browsing by category with visual cards
- Shopping cart functionality with local state persistence
- Consultation form for customer inquiries
- WhatsApp integration for order completion
- Responsive design optimized for mobile and desktop

### Backend Architecture

**Technology Stack:**
- Express.js server with TypeScript
- RESTful API design pattern
- Memory-based storage interface with database abstraction
- Session management for cart persistence

**API Structure:**
- Product management endpoints for CRUD operations
- Consultation submission handling
- Cart management with session-based tracking
- Modular route registration system

**Data Layer:**
- Abstract storage interface (IStorage) for database operations
- In-memory implementation for development
- Prepared for database integration with consistent interface

### Data Storage Solutions

**Database Design:**
- Drizzle ORM with PostgreSQL dialect for type-safe database operations
- Three main entities: products, consultations, and cart_items
- UUID-based primary keys for all entities
- Proper foreign key relationships and constraints

**Schema Structure:**
- Products: id, name, category, description, price (in cents), imageUrl
- Consultations: id, name, budget, preferences, phone
- Cart Items: id, productId, quantity, sessionId

### Authentication and Authorization

**Current Implementation:**
- Session-based cart management without user authentication
- Phone number collection for consultation requests
- WhatsApp-based customer communication

**Security Considerations:**
- Input validation using Zod schemas
- SQL injection prevention through parameterized queries
- XSS protection through React's built-in escaping

### External Service Integrations

**WhatsApp Business Integration:**
- Direct link generation for customer orders
- Formatted message templates for product inquiries
- Phone number: +961 71 294 697

**Image Management:**
- Static asset hosting for product images
- Generated placeholder images for development
- Optimized loading with proper alt text and lazy loading

**Social Media Integration:**
- Links to Instagram, Facebook, Snapchat, and TikTok profiles
- Consistent branding across platforms

**Deployment and Development:**
- Replit-optimized configuration with development banners
- Vite HMR for fast development iteration
- Production build optimization with code splitting