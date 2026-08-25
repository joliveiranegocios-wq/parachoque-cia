import { gerarProtocolo } from "./protocolo";

describe("gerarProtocolo", () => {
  it("segue o formato PC-AAMMDD-XXXX", () => {
    expect(gerarProtocolo()).toMatch(/^PC-\d{6}-[A-Z0-9]{4}$/);
  });

  it("gera valores distintos entre chamadas sucessivas", () => {
    const protocolos = new Set(Array.from({ length: 50 }, () => gerarProtocolo()));
    expect(protocolos.size).toBeGreaterThan(1);
  });
});
