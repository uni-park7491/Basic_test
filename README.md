# W SC · WebKey Plus 컨트랙트 스캔

브랜드 마크는 **W** 로고와 그 아래 필기체 **SC**입니다.  
지갑 또는 스마트 컨트랙트 주소를 넣으면 WebKey Plus(Anubis Chain) 공식 컨트랙트 기준으로 스테이킹, 장기 스테이킹, 터빈, ILO, 기여가치, 친구초대, NFT 마운트, DAO CID/리워드, GWKEY, 스왑 수수료·시그널, 실시간 APY를 읽습니다.

모바일(갤럭시·아이폰) 하단 탭, 48px 터치 영역, `viewport-fit=cover`를 적용했습니다.

## 실행

`index.html`을 열거나:

```bash
python3 -m http.server 8000
```

공개 배포는 GitHub Pages (`main` → `gh-pages`)입니다.

## 공식 주소 출처

`data/official.js`에 adao2.io DApp 번들(`kge[6714]`), Anubis RPC, `api.adao2.io`, GeckoTerminal에서 확인한 주소를 고정했습니다.

- DApp: https://adao2.io
- API: https://api.adao2.io/api/v1
- RPC: https://rpc2.anubispace.org · chainId **6714**
- 탐색기: https://browser.anubispace.org

핵심 토큰

| 심볼 | 주소 | 비고 |
| --- | --- | --- |
| ADAO2 | `0x7a242e5815c9B406dAb597388F33C83BB0caa79e` | decimals 9, 매도세 6% |
| GWKEY | `0xcB1F55dC842f22E5f1fFCfDe83c24B068c887ecA` | 21만 개, 매도세 4% |
| USDT | `0xDfb6a28BC6DC51fed17c27C880F2c66cDd040A3e` | decimals 6 |
| ILO | `0x65ceF30Eae50cA5f6E26e8bFb85d0dc3F0deeB46` | 청구 → 터빈 |
| TURBINE | `0xed5DDeC6a20214aC8C6fd79Fb087efb4eEc46782` | ILO/이자 청구 도착지 |
| COMMUNITY | `0xA9a18832dcDaA9b7988542B304b010C45E701cE3` | `levelOf` / 레퍼럴 |

수수료는 온체인 `feeRatio / PRECISION` + RocketSwap AMM **0.30%**입니다.  
APY는 `(1 + epoch.distribute / sADAO2.circulatingSupply) ^ 730 − 1` (12시간 에포크 × 연 730회).

`levelOf`(화면에 적힌 evelOf)는 Community 컨트랙트의 uint256 원시 직급/깊이이며, DAO CID는 `V{level}`입니다.

읽기 전용입니다. 투자 권유가 아닙니다.
