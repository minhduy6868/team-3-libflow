export type BannerKind = "error" | "success";

export interface BannerMessage {
  kind: BannerKind;
  text: string;
}

interface MessageBannerProps {
  message: BannerMessage | null;
}

export function MessageBanner({ message }: MessageBannerProps) {
  if (message === null) {
    return null;
  }

  return (
    <p
      role={message.kind === "error" ? "alert" : "status"}
      className={`message-banner message-banner-${message.kind}`}
    >
      {message.text}
    </p>
  );
}
