import { Upload } from 'lucide-react';
import { useState } from 'react';

const COLORS = { primary: '#3398D3' };

interface FileUploadProps {
    lang: string;
    t: any;
    onFilesChange: (files: File[]) => void;
}

export const FileUpload = ({ t, onFilesChange }: FileUploadProps) => {
    const [files, setFiles] = useState<File[]>([]);

    const handleFiles = (newFiles: FileList | null) => {
        if (!newFiles) return;

        const valid = Array.from(newFiles).filter(file => {
            const allowed = ['application/pdf', 'image/jpeg', 'image/png'].includes(file.type);
            const sizeOk = file.size <= 5 * 1024 * 1024;
            return allowed && sizeOk;
        });

        if (valid.length < newFiles.length) {
            alert('Only PDF, JPG, PNG files ≤ 5MB are allowed.');
        }

        const updated = [...files, ...valid];
        setFiles(updated);
        onFilesChange(updated);
    };

    const removeFile = (i: number) => {
        const updated = files.filter((_, idx) => idx !== i);
        setFiles(updated);
        onFilesChange(updated);
    };

    return (
        <div>
            <div
                onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => document.getElementById('file-input')?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:bg-blue-50 cursor-pointer bg-gray-50 transition"
            >
                <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center bg-white shadow-lg">
                    <Upload size={40} style={{ color: COLORS.primary }} />
                </div>
                <p className="text-lg font-semibold text-gray-700">{t.upload}</p>
                <p className="text-sm text-gray-500 mt-2">PDF, JPG, PNG • Max 5MB each</p>
                <input
                    id="file-input"
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => handleFiles(e.target.files)}
                />
            </div>

            {files.length > 0 && (
                <div className="mt-8">
                    <p className="font-semibold text-gray-800 mb-4">Selected Files ({files.length})</p>
                    <div className="space-y-3">
                        {files.map((file, i) => (
                            <div key={i} className="flex items-center justify-between bg-gray-100 px-5 py-3 rounded-lg">
                                <span className="text-sm truncate max-w-md">{file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                                <button onClick={() => removeFile(i)} className="text-red-600 hover:text-red-800 font-medium">
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};