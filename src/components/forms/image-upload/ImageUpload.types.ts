export interface SelectedImageItem {
  id: string;
  file: File;
  previewUrl: string;
}

export interface ImageUploadProps {
  id?: string;
  label: string;
  helperText?: string;
  error?: string;
  value?: readonly SelectedImageItem[];
  onChange?: (items: SelectedImageItem[]) => void;
  maxFiles?: number;
  maxFileSizeBytes?: number;
  disabled?: boolean;
  allowCamera?: boolean;
  uploadProgress?: Record<string, number>;
  labels?: {
    selectImages?: string;
    takePhoto?: string;
    removeImage?: string;
    maxFilesReached?: string;
    fileTooLarge?: string;
    invalidType?: string;
  };
}
