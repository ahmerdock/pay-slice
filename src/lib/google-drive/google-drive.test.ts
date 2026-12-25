import { findFiles, saveFile } from "./google-drive";

const reply = (status: number, body: string) =>
  ({ ok: status < 400, status, text: async () => body }) as Response;

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  globalThis.fetch = mockFetch;
});

describe("Drive requests", () => {
  it("creates in the hidden folder, and replaces without moving", async () => {
    mockFetch.mockImplementation(async () => reply(200, "{}"));

    await saveFile("t", "f", "{}", null);
    await saveFile("t", "f", "{}", "id");

    const [[, create], [url, replace]] = mockFetch.mock.calls;
    expect(create.method).toBe("POST");
    expect(create.body).toContain('"parents":["appDataFolder"]');
    expect(replace.method).toBe("PATCH");
    expect(url).toContain("/id?");
    expect(replace.body).not.toContain("parents");
  });

  it("returns the file ids, or none", async () => {
    mockFetch.mockResolvedValueOnce(
      reply(200, '{"files":[{"id":"a"},{"id":"b"}]}'),
    );
    await expect(findFiles("t", "f")).resolves.toEqual(["a", "b"]);

    mockFetch.mockResolvedValueOnce(reply(200, "{}"));
    await expect(findFiles("t", "f")).resolves.toEqual([]);
  });

  it.each(["null", "[]", '{"files":"a"}', '{"files":[{}]}', "<html>"])(
    "refuses an answer it cannot read: %s",
    async (body) => {
      mockFetch.mockResolvedValue(reply(200, body));

      await expect(findFiles("t", "f")).rejects.toThrow();
    },
  );

  it("keeps Google's status on a refusal", async () => {
    mockFetch.mockResolvedValue(reply(403, "storageQuotaExceeded"));

    await expect(findFiles("t", "f")).rejects.toMatchObject({
      status: 403,
      message: "storageQuotaExceeded",
    });
  });

  it("reports a lost connection as status 0", async () => {
    mockFetch.mockRejectedValue(new TypeError("Network request failed"));

    await expect(findFiles("t", "f")).rejects.toMatchObject({ status: 0 });
  });
});
