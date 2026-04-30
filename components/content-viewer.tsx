"use client";

import { FileText, Video, Headphones, ImageIcon, File, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/lib/utils";

interface ContentItem {
  id: string;
  type: string;
  title: string;
  url: string;
  fileSize: number | null;
  mimeType?: string | null;
}

export function ContentViewer({ content }: { content: ContentItem }) {
  switch (content.type) {
    case "VIDEO":
      return (
        <div className="rounded-xl overflow-hidden bg-black">
          <video
            src={content.url}
            controls
            controlsList="nodownload"
            className="w-full max-h-[500px]"
            preload="metadata"
          >
            Your browser does not support the video tag.
          </video>
          <div className="p-3 bg-muted/40">
            <p className="text-sm font-medium">{content.title}</p>
          </div>
        </div>
      );

    case "AUDIO":
      return (
        <div className="rounded-xl border p-4 bg-muted/20">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Headphones className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="font-medium text-sm">{content.title}</p>
              {content.fileSize && (
                <p className="text-xs text-muted-foreground">{formatFileSize(content.fileSize)}</p>
              )}
            </div>
          </div>
          <audio src={content.url} controls className="w-full" preload="metadata">
            Your browser does not support audio.
          </audio>
        </div>
      );

    case "PDF":
      return (
        <div className="rounded-xl border overflow-hidden">
          <div className="flex items-center justify-between p-3 bg-muted/40 border-b">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-red-500" />
              <span className="text-sm font-medium">{content.title}</span>
              {content.fileSize && (
                <span className="text-xs text-muted-foreground">{formatFileSize(content.fileSize)}</span>
              )}
            </div>
            <Button variant="outline" size="sm" asChild>
              <a href={content.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3.5 w-3.5" />
                Open
              </a>
            </Button>
          </div>
          <iframe
            src={`${content.url}#toolbar=0`}
            className="w-full h-[600px]"
            title={content.title}
          />
        </div>
      );

    case "IMAGE":
      return (
        <div className="rounded-xl border overflow-hidden">
          <div className="flex items-center gap-2 p-3 bg-muted/40 border-b">
            <ImageIcon className="h-4 w-4 text-green-500" />
            <span className="text-sm font-medium">{content.title}</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={content.url} alt={content.title} className="w-full h-auto max-h-[600px] object-contain" />
        </div>
      );

    case "TEXT":
    case "DOCUMENT":
      return (
        <div className="rounded-xl border p-4 bg-muted/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <File className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-sm">{content.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant="outline" className="text-xs">
                    {content.type.toLowerCase()}
                  </Badge>
                  {content.fileSize && (
                    <span className="text-xs text-muted-foreground">{formatFileSize(content.fileSize)}</span>
                  )}
                </div>
              </div>
            </div>
            <Button variant="outline" size="sm" asChild>
              <a href={content.url} target="_blank" rel="noopener noreferrer" download>
                Download
              </a>
            </Button>
          </div>
        </div>
      );

    default:
      return null;
  }
}
