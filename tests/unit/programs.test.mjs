import test from "node:test";
import assert from "node:assert/strict";
import { Wallet, Interface } from "ethers";
import { buildStampAuthorization, PROGRAM_DOMAIN_VERSION } from "../../src/lib/contracts/program-authorization.mjs";
import { deriveProgramNullifier } from "../../src/lib/eligibility/nullifier.mjs";
import { newDiscountCode, hashDiscountCode } from "../../src/lib/programs/code.mjs";
import { signAttestation, verifyAttestation } from "../../src/lib/programs/attestation.mjs";
import { programInput } from "../../src/lib/programs/input.mjs";
import { allowedRedirect } from "../../src/lib/programs/redirect.mjs";
import { decodeNoirPublicSignals } from "../../src/lib/zkemail/public-signals.mjs";
const secret=Buffer.alloc(32,7), base=`0x${"12".repeat(32)}`, contract=`0x${"34".repeat(20)}`;
test("program nullifier is deterministic and scoped",()=>{const a=deriveProgramNullifier(secret,base,{chainId:43113,contract,programId:1});assert.match(a,/^0x[0-9a-f]{64}$/);assert.equal(a,deriveProgramNullifier(secret,base,{chainId:43113,contract,programId:1}));assert.notEqual(a,deriveProgramNullifier(secret,base,{chainId:43113,contract,programId:2}));assert.throws(()=>deriveProgramNullifier(secret,base,{chainId:0,contract,programId:1}));});
test("discount codes have eight unambiguous characters and hash exactly",()=>{const code=newDiscountCode();assert.match(code,/^UNI-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);assert.equal(hashDiscountCode(code).length,64);assert.notEqual(hashDiscountCode(code),hashDiscountCode(newDiscountCode()));assert.throws(()=>hashDiscountCode("UNI-0000-0000"));});
test("attestation EIP-712 round trip",async()=>{const issuer=Wallet.createRandom();const a={programId:"p1",chainProgramId:"1",nullifier:base,school:"HCMUS",issuedAt:100,expiresAt:200,contract};const sig=await signAttestation(issuer.privateKey,a);assert.ok(verifyAttestation(a,sig,issuer.address));assert.equal(verifyAttestation({...a,school:"OTHER"},sig,issuer.address),false);});
const common={title:"Student welcome",description:"A useful offer for verified students.",sponsor:"UniPass",eligibility:"STUDENT",allowedSchoolDomains:[],cap:100,closesAt:new Date(Date.now()+86400000).toISOString()};
test("per-kind program validation",()=>{const cases=[{kind:"GIVEAWAY",amountPerClaim:"5000000",extra:{}},{kind:"SCHOLARSHIP",amountPerClaim:"0",extra:{awardAmount:"10000000",questionPrompt:"Why should you receive this award?"}},{kind:"DISCOUNT",amountPerClaim:"0",extra:{brand:"Cafe",discountText:"20 percent off",terms:"One use per student"}},{kind:"ECOSYSTEM",amountPerClaim:"0",extra:{partnerName:"Builder Quest",redirectAllowList:["https://partner.example/callback"],questText:"Build an app"}}];for(const value of cases)assert.ok(programInput.safeParse({...common,...value}).success,value.kind);assert.equal(programInput.safeParse({...common,...cases[1],eligibility:"OPEN"}).success,false);assert.equal(programInput.safeParse({...common,...cases[2],amountPerClaim:"5"}).success,false);assert.equal(programInput.safeParse({...common,...cases[3],extra:{...cases[3].extra,redirectAllowList:[]}}).success,false);});
test("redirect allow-list checks exact origin and path",()=>{const list=["https://partner.example/callback"];assert.equal(allowedRedirect("https://partner.example/callback?x=1",list,"https://unipass.example")?.pathname,"/callback");assert.equal(allowedRedirect("https://partner.example.evil/callback",list,"https://unipass.example"),null);assert.equal(allowedRedirect("https://partner.example/other",list,"https://unipass.example"),null);assert.equal(allowedRedirect("javascript:alert(1)",list,"https://unipass.example"),null);assert.equal(allowedRedirect("http://localhost:3333/callback",list,"http://localhost:3000")?.port,"3333");});
test("Noir public outputs decode a hashed email sender field",()=>{const spec=[{name:"email_sender",isHashed:true,maxLength:64,parts:[{isPublic:true}]},{name:"sender_domain",isHashed:false,maxLength:10,parts:[{isPublic:true}]},{name:"challenge",isHashed:false,maxLength:3,parts:[{isPublic:true}]}];const text=(s,len)=>[...Array.from(s,c=>`0x${c.charCodeAt(0).toString(16)}`),...Array(len-s.length).fill("0x0"),`0x${s.length.toString(16)}`];const signals=["0x0","0x0","0x0","0x0","0x1234",...text("edu.vn",10),...text("abc",3)];assert.deepEqual(decodeNoirPublicSignals(signals,spec),{email_sender:["0x1234"],sender_domain:["edu.vn"],challenge:["abc"]});});

test("Programs V2 authorization domain and create calldata",()=>{const {domain,authorization}=buildStampAuthorization({programId:7,nullifier:base,recipient:contract,verifyingContract:contract,nowSeconds:100});assert.equal(PROGRAM_DOMAIN_VERSION,"2");assert.equal(domain.version,"2");assert.equal(authorization.programId,"7");const iface=new Interface(["function createProgram(uint8,uint32,uint64,uint256,uint256)"]);const data=iface.encodeFunctionData("createProgram",[1,5,1000,0,1000000]);assert.deepEqual(iface.decodeFunctionData("createProgram",data).map(String),["1","5","1000","0","1000000"]);});

test("tUSDC amounts display without a trailing .0 and keep every base unit", async () => {
  const { formatTusdc } = await import("../../src/lib/programs/amount.mjs");
  assert.equal(formatTusdc("5000000"), "5");
  assert.equal(formatTusdc(1234500000n), "1,234.5");
  assert.equal(formatTusdc("1"), "0.000001");
  assert.equal(formatTusdc("0"), "0");
});
