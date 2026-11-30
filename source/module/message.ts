//

import {AsyncOrSync} from "ts-essentials";


export type Locale = string;
export type Messages = Record<string, string>;
export type MessageInventory = Record<Locale, Messages | (() => AsyncOrSync<Messages>)>;

export async function getMessages(messageInventory: MessageInventory, locale: Locale): Promise<Messages> {
  const messages = messageInventory[locale];
  if (messages !== undefined && typeof messages === "function") {
    return await messages();
  } else if (messages !== undefined) {
    return messages;
  } else {
    return {};
  }
}

export function convertMessages(messages: Messages, convert: (message: string) => string): Messages {
  const convertedMessages = Object.fromEntries(Object.entries(messages).map(([key, message]) => [key, convert(message)]));
  return convertedMessages;
}