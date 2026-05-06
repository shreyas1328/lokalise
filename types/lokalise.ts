export interface LokaliseTranslations {
 [key: string]: string;
}

export interface WebhookPayload {
 event: string;
 project: {
   id: string;
   name: string;
 };
 translation: {
   key_id: number;
   language_iso: string;
   translation: string;
 };
}