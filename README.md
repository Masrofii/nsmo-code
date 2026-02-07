# Project Setup

This project has been converted to a Node.js application to support dynamic file uploads.

## Prerequisites

- Node.js installed on your machine.

## Installation

1. Open a terminal in the project folder.
2. Run `npm install` to install dependencies.

## Running the Server

1. Run `node server.js` to start the server.
2. Open your browser and go to `http://localhost:3000`.

## Features

- **Dynamic File Listing**: The homepage automatically lists all `.htm` and `.html` files in the `public` folder.
- **File Upload**: Click "رفع ملف جديد" on the homepage to upload new HTML files.
- **Instant Updates**: Uploaded files appear instantly on the homepage without needing code changes.

## Deployment

To deploy this application, use a Node.js hosting service like Render, Railway, Heroku, or a VPS. Static hosting (like GitHub Pages) will not support the upload feature.
