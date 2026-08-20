import React, { useState } from "react";
import {
  X,
  FileDown,
  FileText,
  FileSpreadsheet,
  FileCode,
  Download,
  Check,
} from "lucide-react";
import { Conversation } from "../types";
import { downloadPDF, downloadDOCX, downloadSpreadsheet, downloadTextFile } from "../utils/exportUtils";

interface FileExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentChat?: Conversation;
}

export const FileExportModal: React.FC<FileExportModalProps> = ({
  isOpen,
  onClose,
  currentChat,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<"pdf" | "docx" | "xlsx" | "csv" | "md" | "txt" | "json">("pdf");
  const [customTitle, setCustomTitle] = useState(currentChat?.title || "LUNO_Export");
  const [customText, setCustomText] = useState(
    (currentChat?.messages || [])
      .map((m) => `${m.role === "user" ? "### User" : "### LUNO"}\n\n${m.content}\n`)
      .join("\n---\n\n")
  );
  const [isExported, setIsExported] = useState(false);

  if (!isOpen) return null;

  const handleExport = async () => {
    const filename = customTitle.trim() || "LUNO_Document";
    const textContent = customText || "Empty document";

    if (selectedFormat === "pdf") {
      downloadPDF(filename, textContent);
    } else if (selectedFormat === "docx") {
      await downloadDOCX(filename, textContent);
    } else if (selectedFormat === "xlsx" || selectedFormat === "csv") {
      // Parse chat or text into rows
      const rows = [
        ["Role", "Timestamp", "Message Content"],
        ...(currentChat?.messages || []).map((m) => [
          m.role,
          new Date(m.timestamp).toISOString(),
          m.content,
        ]),
      ];
      if (rows.length === 1) {
        rows.push(["General", new Date().toISOString(), textContent]);
      }
      downloadSpreadsheet(filename, rows, selectedFormat);
    } else if (selectedFormat === "md" || selectedFormat === "txt" || selectedFormat === "json") {
      downloadTextFile(
        filename,
        selectedFormat === "json"
          ? JSON.stringify(currentChat || { content: textContent }, null, 2)
          : textContent,
        selectedFormat
      );
    }

    setIsExported(true);
    setTimeout(() => setIsExported(false), 2500);
  };

  const formatCards = [
    {
      id: "pdf" as const,
      name: "PDF Document (.pdf)",
      desc: "Printable, structured document format",
      icon: <FileText className="w-5 h-5 text-rose-500" />,
    },
    {
      id: "docx" as const,
      name: "Word Document (.docx)",
      desc: "Editable Microsoft Word document",
      icon: <FileText className="w-5 h-5 text-blue-500" />,
    },
    {
      id: "xlsx" as const,
      name: "Excel Sheet (.xlsx)",
      desc: "Structured spreadsheet data",
      icon: <FileSpreadsheet className="w-5 h-5 text-emerald-500" />,
    },
    {
      id: "md" as const,
      name: "Markdown (.md)",
      desc: "Clean markdown for notes & wikis",
      icon: <FileCode className="w-5 h-5 text-purple-500" />,
    },
    {
      id: "txt" as const,
      name: "Plain Text (.txt)",
      desc: "Raw lightweight text file",
      icon: <FileText className="w-5 h-5 text-slate-500" />,
    },
    {
      id: "json" as const,
      name: "Full Data (.json)",
      desc: "Raw JSON with timestamps and metadata",
      icon: <FileCode className="w-5 h-5 text-amber-500" />,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-xl bg-[#FDFDFC] dark:bg-[#141413] rounded-3xl border border-[#ECECE8] dark:border-[#2E2E2A] shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="p-5 border-b border-[#ECECE8] dark:border-[#2E2E2A] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FF6B35]/10 flex items-center justify-center text-[#FF6B35]">
              <FileDown className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
                File & Document Export Hub
              </h2>
              <p className="text-xs text-[#7A7A75] dark:text-[#A0A09A]">
                Download chat notes, code, or generated files
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#A0A09A] hover:text-[#1A1A1A] dark:hover:text-[#F7F7F5] hover:bg-[#F7F7F5] dark:hover:bg-[#1C1C1A] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Document Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
              File Name
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-xs font-medium text-[#1A1A1A] dark:text-[#F7F7F5] focus:outline-none focus:border-[#FF6B35]"
            />
          </div>

          {/* Format selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
              Choose Export Format
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {formatCards.map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => setSelectedFormat(fmt.id)}
                  className={`text-left p-3 rounded-2xl border transition flex items-start gap-2.5 ${
                    selectedFormat === fmt.id
                      ? "bg-[#FF6B35]/10 border-[#FF6B35] text-[#1A1A1A] dark:text-[#F7F7F5]"
                      : "bg-[#F7F7F5] dark:bg-[#1C1C1A] border-[#ECECE8] dark:border-[#2E2E2A] text-[#5A5A55] dark:text-[#A0A09A] hover:border-[#FF6B35]/50"
                  }`}
                >
                  <div className="p-1.5 rounded-lg bg-white dark:bg-[#232320] shadow-xs shrink-0 border border-[#ECECE8] dark:border-[#2E2E2A]">
                    {fmt.icon}
                  </div>
                  <div>
                    <div className="text-xs font-bold">{fmt.name}</div>
                    <div className="text-[10px] text-[#7A7A75] dark:text-[#A0A09A]">
                      {fmt.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Preview snippet */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">
              Content Preview
            </label>
            <textarea
              rows={4}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[#F7F7F5] dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] text-xs font-mono text-[#5A5A55] dark:text-[#A0A09A] focus:outline-none"
            />
          </div>

          {/* Action button */}
          <button
            type="button"
            onClick={handleExport}
            className="w-full py-3 px-4 rounded-2xl bg-[#FF6B35] hover:bg-[#E85924] text-white font-bold text-sm shadow-xs flex items-center justify-center gap-2 transition"
          >
            {isExported ? (
              <>
                <Check className="w-4 h-4 text-white" />
                <span>Downloaded Successfully!</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download {selectedFormat.toUpperCase()} File</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
