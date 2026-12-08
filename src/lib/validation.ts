export const MESSAGE_MAX_LENGTH = 1000;
export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 80;
export const PHONE_MAX_LENGTH = 30;

const phonePattern = /^\+?[0-9() .-]{6,30}$/;

export type ChatFormValues = {
  name: string;
  phone: string;
  message: string;
};

export type ChatFormErrors = Partial<Record<keyof ChatFormValues, string>>;

export function validateChatForm(values: ChatFormValues): ChatFormErrors {
  const errors: ChatFormErrors = {};
  const name = values.name.trim();
  const phone = values.phone.trim();
  const message = values.message.trim();

  if (name.length < NAME_MIN_LENGTH || name.length > NAME_MAX_LENGTH) errors.name = 'name';
  if (phone && (!phonePattern.test(phone) || phone.length > PHONE_MAX_LENGTH)) errors.phone = 'phone';
  if (message.length < 1 || message.length > MESSAGE_MAX_LENGTH) errors.message = 'message';

  return errors;
}

export function isValidMessageBody(value: string) {
  const message = value.trim();
  return message.length >= 1 && message.length <= MESSAGE_MAX_LENGTH;
}
