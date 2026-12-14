"use client"

import React from 'react';
import { FileUploader as SharedFileUploader } from '@tinytask/ui/forms/file-uploader';

export function FileUploader({ onFileSelect, selectedFile }: { onFileSelect: (file: File) => void; selectedFile: File | null }) {
    return <SharedFileUploader onFileSelect={onFileSelect} selectedFileName={selectedFile?.name} accept=".docx" allowedExtensions={['.docx']} description="Choose a Word (.docx) file" />;
}
