# Deploying to Vercel

To deploy this application to Vercel and enable file uploads, you must use **Vercel Blob** for storage, as Vercel does not support saving files to the disk permanently.

## Setup Instructions

1.  **Push to GitHub**:
    -   Initialize git: `git init`
    -   Add files: `git add .`
    -   Commit: `git commit -m "Initial commit"`
    -   Push to a GitHub repository.

2.  **Import to Vercel**:
    -   Go to [Vercel](https://vercel.com).
    -   Click "Add New..." -> "Project".
    -   Import your GitHub repository.

3.  **Add Vercel Blob**:
    -   Once the project is created, go to the **Storage** tab in your Vercel project dashboard.
    -   Click "Connect Store" and select **Blob**.
    -   Follow the steps to create a new Blob store.
    -   This will automatically add the environment variable `BLOB_READ_WRITE_TOKEN` to your project.

4.  **Redeploy**:
    -   Go to the **Deployments** tab.
    -   Redeploy your latest commit (or push a new change) so the new environment variable is picked up.

## How it Works
-   **Local Development**: The app detects there is no Blob token and saves files to the local `public/` folder.
-   **Vercel Production**: The app detects the `BLOB_READ_WRITE_TOKEN` and automatically switches to saving/loading files from Vercel Blob storage.
