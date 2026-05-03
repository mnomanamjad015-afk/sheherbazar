# Deployment Guide

This project is ready to deploy on Vercel or Netlify. Follow the steps below for your preferred platform.

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Git repository initialized
- Environment variables configured

## Environment Variables

The following environment variables are required:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PROJECT_ID=your-project-id
VITE_SUPABASE_PUBLISHABLE_KEY=your-public-key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_PUBLISHABLE_KEY=your-public-key
```

See `.env.example` for the complete template.

## Building Locally

```bash
npm install --legacy-peer-deps
npm run build
npm run preview
```

The production build will be created in the `dist/` folder.

## Deployment to Vercel

### Option 1: Using Vercel Dashboard

1. Go to https://vercel.com/dashboard
2. Click "Add New..." → "Project"
3. Import your GitHub repository
4. Configure build settings:
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install --legacy-peer-deps`
5. Add environment variables in the "Environment Variables" section
6. Click "Deploy"

### Option 2: Using Vercel CLI

```bash
npm install -g vercel
vercel
# Follow the prompts to deploy
```

## Deployment to Netlify

### Option 1: Using Netlify Dashboard

1. Go to https://app.netlify.com
2. Click "New site from Git"
3. Connect your GitHub account and select the repository
4. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
5. Add environment variables in "Site settings" → "Build & deploy" → "Environment"
6. Click "Deploy site"

### Option 2: Using Netlify CLI

```bash
npm install -g netlify-cli
netlify deploy
# Follow the prompts to deploy
```

## Project Configuration Files

- **vercel.json** - Vercel deployment configuration
- **netlify.toml** - Netlify deployment configuration
- **.env.example** - Template for environment variables
- **wrangler.jsonc** - Cloudflare Workers configuration (if using)

## Build Output

The build creates two main directories:
- `dist/client/` - Client-side assets
- `dist/server/` - Server-side code

## Important Notes

1. **Peer Dependencies**: This project uses `--legacy-peer-deps` during installation due to version conflicts between @tanstack/zod-adapter and zod. Both deployment platforms will handle this automatically.

2. **Node Version**: Ensure your deployment platform is configured to use Node.js 18 or higher.

3. **Environment Variables**: Make sure to set all environment variables in your deployment platform before deploying.

4. **First Deploy**: The first deploy may take longer due to dependency installation. Subsequent deploys will be faster.

## Troubleshooting

### Build Fails with Dependency Error
Make sure the build command includes `--legacy-peer-deps`:
```bash
npm run build --legacy-peer-deps
```

### Missing Environment Variables
Verify all Supabase configuration is set in your deployment platform's environment variables section.

### TypeScript Errors
The project uses strict TypeScript configuration. Ensure all types are properly defined before deploying.

## Post-Deployment

After deployment:
1. Test all functionality with your Supabase instance
2. Verify all API calls are working correctly
3. Check the deployment logs for any warnings
4. Set up monitoring and error tracking
5. Configure custom domains if needed

## Support

For issues with:
- **Vercel**: https://vercel.com/support
- **Netlify**: https://docs.netlify.com
- **Supabase**: https://supabase.com/docs
- **TanStack Start**: https://tanstack.com/start

