/**
 * Chuẩn hóa chuỗi để so sánh đáp án thân thiện hơn:
 * - Bỏ khoảng trắng thừa đầu/cuối và gom nhiều khoảng trắng thành 1
 * - Chuyển về chữ thường
 * - Bỏ dấu câu ở cuối (., !, ?)
 */
export function normalizeAnswer(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/g, '')
    .trim();
}

/**
 * Kiểm tra câu trả lời của người dùng có khớp với đáp án chuẩn không.
 * Hỗ trợ nhiều nghĩa ngăn cách bởi dấu phẩy (,), chấm phẩy (;), hoặc dấu gạch chéo (/).
 * Ví dụ: đáp án lưu là "nhanh, nhanh chóng" -> nhập "nhanh", "nhanh chóng" hay "nhanh, nhanh chóng" đều đúng.
 */
export function isAnswerCorrect(userInput: string, expected: string): boolean {
  const normalizedUser = normalizeAnswer(userInput);
  if (!normalizedUser) return false;

  const normalizedExpected = normalizeAnswer(expected);
  if (normalizedUser === normalizedExpected) return true;

  const acceptedParts = expected
    .split(/[,;/]/)
    .map((part) => normalizeAnswer(part))
    .filter(Boolean);

  return acceptedParts.some((part) => part === normalizedUser);
}
