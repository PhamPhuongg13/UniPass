/** Canonical public Fuji deployment. Environment variables still override these for local or forked deployments. */
export const FUJI_CONTRACTS = {
  eventManager: "0xFC6289Cc8e4dA635138815d75D84172C17135817",
  ticket: "0x0e84c98597647C73Ac64bae8cd25e0eb8F92353f",
  poll: "0x03Dd8Ba6D1e2b80Ce0947eD97b07a80876d9dDf0",
  programs: "0xD779787Da728441DdE4E19ED5E036af9571aF016",
  tusdc: "0x1b06E7C3F80E236A5792D75f0571Cf3935ddAC84",
  safe: "0x78b503A7B1d45699a643cA65fCB5e238d05DDE45",
  zkEmail: "0xA77A0B32F798D7a26e647d638288FD5726F3D37e",
  sp1Verifier: "0x3403FA3C107a4FdF96E0F24153E03b9dF84E5b47",
  issuer: "0x50cD941884ae70038E32EB37F151e89916bbeFDc",
} as const;
