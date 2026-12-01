import { buildMultipartBody, escapeQueryValue } from "./google-drive.utils";

describe("escapeQueryValue", () => {
  it("escapes backslashes and quotes", () => {
    expect(escapeQueryValue("a'b\\c")).toBe("a\\'b\\\\c");
  });
});

describe("buildMultipartBody", () => {
  it("puts the metadata and content in separate CRLF parts", () => {
    expect(buildMultipartBody({ name: "a" }, '{"b":1}', "X")).toBe(
      "--X\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" +
        '{"name":"a"}\r\n' +
        "--X\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" +
        '{"b":1}\r\n--X--\r\n',
    );
  });
});
