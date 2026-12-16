export interface SelectedDocumentItem {
  id: string;
  file: File;
}

export interface DocumentUploadProps {
  id?: string;
  label: string;
  helperText?: string;
  error?: string;
  value?: readonly SelectedDocumentItem[];
  onChange?: (items: SelectedDocumentItem[]) => void;
  acceptedMimeTypes?: readonly string[];
  maxFiles?: number;
  maxFileSizeBytes?: number;
  disabled?: boolean;
  labels?: {
    dropzoneText?: string;
    browseButton?: string;
    removeFile?: string;
    maxFilesReached?: string;
    invalidFile?: string;
  };
}
