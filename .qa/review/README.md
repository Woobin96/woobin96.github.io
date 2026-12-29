# 공우빈 QA 포트폴리오 변경 검토

[변경된 코드 확인](https://github.com/Woobin96/woobin96.github.io/compare/889a1a69b76ac70297e9e6af97d40f90a5dcfbfd...4ca6778f9882ad5a8afd8c1f97d726c232dceee6) · [Chrome 테스트 결과와 전체 캡처](https://github.com/Woobin96/woobin96.github.io/actions/runs/52468244731)

운영본 `889a1a6`과 작업본 `4ca6778`을 같은 브라우저와 화면 크기에서 비교했습니다. 이 자료와 검사 코드는 검증 브랜치에만 있습니다.

## 첫 화면

### 변경 전 · 1280px
![기존 첫 화면](before-1280.jpg)

### 변경 후 · 1280px
![작업본 첫 화면](after-1280.jpg)

### 모바일 · 390px

| 변경 전 | 변경 후 |
| --- | --- |
| ![기존 첫 화면](before-390.jpg) | ![작업본 첫 화면](after-390.jpg) |

## 경력과 리더십

![경력 타임라인](career-1280.jpg)
![팀 운영 경험](lead-1280.jpg)

## QA 사례와 자동화 도구

![QA 사례](cases-1280.jpg)
![자동화 도구](tools-1280.jpg)

| QA 사례 · 390px | 자동화 · 390px | Jira 상세 · 360px |
| --- | --- | --- |
| ![QA 사례](cases-390.jpg) | ![수행 이력](tools-390.jpg) | ![등록 통계](jira-360.jpg) |

## 수치 해석 및 검증 범위

- 2026년 12월 기준 총 57개월은 개발 24개월과 QA 33개월의 합입니다. 파트 리더 20개월은 QA 경력에 포함됩니다.
- Jira 개인 등록 2,062건은 994일간 등록한 버그 유형 2,061건과 VOC 1건의 합입니다. 처리 분류 11개는 원본 대시보드의 집계를 따릅니다.
- 자동화 도구로 집계한 520건은 2026년 11월 10일 시트 5개의 팀 수행 기록입니다. 본인이 수행한 91건이 포함됩니다.
- 공수 계산기 화면의 MM은 도구 내부 표기입니다. 본문과 팝업은 480분을 1인일로 환산합니다. 예시 400분은 약 0.83인일입니다.
- Chrome에서 1920·1440·1280·1024·768·430·390·360px의 레이아웃과 숫자 변화를 확인했습니다. 팝업은 1280·360px에서, 터치 입력은 390px에서 검사했습니다.
- 이력서 3개 링크의 다운로드 결과를 저장소 PDF의 원본 바이트와 대조했습니다. 수료증 3건 및 GitHub 프로필 주소도 별도로 열어 확인했습니다.
- 실제 휴대폰, Safari 및 Firefox는 검사 범위에 포함되지 않았습니다. GitHub Pages 배포 후의 동작은 승인 이후에 확인할 수 있습니다.

## Chrome 검증 기록

검사 실행본 `cc59204`의 사이트 파일 3개는 작업 브랜치의 최종 파일과 바이트 단위로 일치합니다. 아래 결과에는 해상도별 반복 검사가 포함됩니다.

```text
motion-1280 [[2,"0","0","0","0","0","0","0",118.09375],[1625,"4","9","2","9","1","8","2,062",118.09375]]
layout-1280 [-15,[],668.59375]
reveal-1280 6
case-visible-1280 ""
nav-progress-1280 [0.4385816008677125,0.4385816084153376,"#connected"]
log-1280 ""
return-1280 ""
motion-1920 [[5,"0","1","0","0","0","0","38",118.953125],[1636,"4","9","2","9","1","8","2,062",118.953125]]
layout-1920 [-15,[],672.21875]
motion-1440 [[11,"0","1","0","1","0","0","68",118.953125],[1627,"4","9","2","9","1","8","2,062",118.953125]]
layout-1440 [-15,[],672.21875]
motion-1024 [[11,"0","1","0","0","0","0","54",107.015625],[1628,"4","9","2","9","1","8","2,062",107.015625]]
layout-1024 [-15,[],622.84375]
motion-768 [[13,"0","2","0","1","0","0","88",98.890625],[1629,"4","9","2","9","1","8","2,062",98.890625]]
layout-768 [-15,[],597.078125]
motion-430 [[5,"0","1","0","0","0","0","36",165.8125],[1622,"4","9","2","9","1","8","2,062",165.8125]]
layout-430 [-15,[],679]
motion-390 [[7,"0","1","0","1","0","0","62",165.8125],[1624,"4","9","2","9","1","8","2,062",165.8125]]
layout-390 [-15,[],697.5]
reveal-390 5
case-visible-390 ""
nav-progress-390 [0.37671879069010417,0.3767187794311546,"#connected"]
log-390 ""
return-390 ""
motion-360 [[8,"0","1","0","0","0","0","48",150.9375],[1624,"4","9","2","9","1","8","2,062",150.9375]]
layout-360 [-15,[],674.296875]
hover ""
card ""
keyboard ""
resume ["공우빈_QA_이력서.pdf",130601,"woobin-qa-resume.pdf?v=1228r2"]
resume ["공우빈_QA_이력서.pdf",130601,"woobin-qa-resume.pdf?v=1228r2"]
resume ["공우빈_QA_이력서.pdf",130601,"woobin-qa-resume.pdf?v=1228r2"]
dialog-1280-case-jira ["case-jira",true,"hidden",0]
synced-1280 ["1,269",0.615442]
scroll-locked-1280 ""
restore-case-jira ""
replay ""
dialog-1280-case-android ["case-android",true,"hidden",0]
nested-zoom ""
restore-case-android ""
dialog-1280-case-connected ["case-connected",true,"hidden",0]
restore-case-connected ""
dialog-1280-case-report-title ["case-report-title",true,"hidden",0]
restore-case-report-title ""
dialog-1280-case-effort-title ["case-effort-title",true,"hidden",0]
restore-case-effort-title ""
dialog-1280-case-tools ["case-tools",true,"hidden",0]
restore-case-tools ""
dialog-1280-case-activity ["case-activity",true,"hidden",0]
restore-case-activity ""
dialog-1280-case-remote ["case-remote",true,"hidden",0]
restore-case-remote ""
dialog-1280-case-wb-office ["case-wb-office",true,"hidden",0]
restore-case-wb-office ""
images-1280 ""
dialog-360-case-jira ["case-jira",true,"hidden",0]
synced-360 ["1,246",0.604553]
scroll-locked-360 ""
restore-case-jira ""
replay ""
dialog-360-case-android ["case-android",true,"hidden",0]
nested-zoom ""
restore-case-android ""
dialog-360-case-connected ["case-connected",true,"hidden",0]
restore-case-connected ""
dialog-360-case-report-title ["case-report-title",true,"hidden",0]
restore-case-report-title ""
dialog-360-case-effort-title ["case-effort-title",true,"hidden",0]
restore-case-effort-title ""
dialog-360-case-tools ["case-tools",true,"hidden",0]
restore-case-tools ""
dialog-360-case-activity ["case-activity",true,"hidden",0]
restore-case-activity ""
dialog-360-case-remote ["case-remote",true,"hidden",0]
restore-case-remote ""
dialog-360-case-wb-office ["case-wb-office",true,"hidden",0]
restore-case-wb-office ""
images-360 ""
end-motion-early ""
reduced-motion ""
reduced-motion-tools ""
legacy "http://127.0.0.1:8850/#connected"
console []
mobile-touch ""
```
