"use strict";

const checklistItems = [
  "売掛金の回収状況",
  "買掛金・未払金の確認",
  "在庫・棚卸の確認",
  "前払費用・前受金の確認",
  "借入金残高と返済予定",
  "設備投資予定",
  "修繕予定",
  "賞与支給予定",
  "役員報酬の確認",
  "保険契約の確認",
  "交際費・広告宣伝費の確認",
  "貸倒懸念債権の有無",
  "補助金・助成金の入金予定",
  "消費税の納税資金確認",
  "法人税等の納税資金確認"
];

const fields = [
  "companyName",
  "industry",
  "closingMonth",
  "businessType",
  "hasTaxAccountant",
  "monthlyTrialBalance",
  "accountingStatus",
  "currentSales",
  "currentGrossProfit",
  "sgaEstimate",
  "operatingProfit",
  "previousSales",
  "previousOperatingProfit",
  "largeSalesPlan",
  "largeExpensePlan",
  "cashBalance",
  "monthlyFixedCost",
  "monthlyLoanRepayment",
  "largePaymentsNext3Months",
  "taxPaymentReserve",
  "bankConsultationPlan",
  "taxAccountantQuestions",
  "bankQuestions",
  "managementConcerns",
  "futurePlans"
];

const moneyFields = new Set([
  "currentSales",
  "currentGrossProfit",
  "sgaEstimate",
  "operatingProfit",
  "previousSales",
  "previousOperatingProfit",
  "cashBalance",
  "monthlyFixedCost",
  "monthlyLoanRepayment"
]);

const fileNames = {
  tax: "tax-accountant-consultation-memo-japan.md",
  management: "management-check-memo-japan.md",
  bank: "bank-consultation-memo-japan.md"
};

let currentMemoType = "tax";

function valueOf(id) {
  const element = document.getElementById(id);
  if (!element) return "";
  const value = element.value.trim();
  if (moneyFields.has(id)) return formatMoney(value);
  return value || "未記入";
}

function rawValueOf(id) {
  const element = document.getElementById(id);
  return element ? element.value.trim() : "";
}

function formatMoney(value) {
  if (value === "") return "未記入";
  const number = Number(value);
  if (!Number.isFinite(number)) return "未記入";
  return `${number.toLocaleString("ja-JP")}円`;
}

function bulletFromText(text) {
  const trimmed = text.trim();
  if (!trimmed) return "- 未記入";
  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `- ${line}`)
    .join("\n");
}

function selectedChecklist() {
  return checklistItems.filter((item) => {
    const input = document.querySelector(`input[name="checklist"][value="${item}"]`);
    return input && input.checked;
  });
}

function checklistMarkdown() {
  const checked = selectedChecklist();
  if (checked.length === 0) {
    return "- 未選択\n- 必要に応じて、税理士へ確認するための材料を整理してください。";
  }
  return checked.map((item) => `- ${item}：税理士へ確認するための材料として整理`).join("\n");
}

function commonData() {
  return {
    companyName: valueOf("companyName"),
    industry: valueOf("industry"),
    closingMonth: valueOf("closingMonth"),
    businessType: valueOf("businessType"),
    hasTaxAccountant: valueOf("hasTaxAccountant"),
    monthlyTrialBalance: valueOf("monthlyTrialBalance"),
    accountingStatus: valueOf("accountingStatus"),
    currentSales: valueOf("currentSales"),
    currentGrossProfit: valueOf("currentGrossProfit"),
    sgaEstimate: valueOf("sgaEstimate"),
    operatingProfit: valueOf("operatingProfit"),
    previousSales: valueOf("previousSales"),
    previousOperatingProfit: valueOf("previousOperatingProfit"),
    largeSalesPlan: bulletFromText(rawValueOf("largeSalesPlan")),
    largeExpensePlan: bulletFromText(rawValueOf("largeExpensePlan")),
    cashBalance: valueOf("cashBalance"),
    monthlyFixedCost: valueOf("monthlyFixedCost"),
    monthlyLoanRepayment: valueOf("monthlyLoanRepayment"),
    largePaymentsNext3Months: bulletFromText(rawValueOf("largePaymentsNext3Months")),
    taxPaymentReserve: valueOf("taxPaymentReserve"),
    bankConsultationPlan: valueOf("bankConsultationPlan"),
    taxAccountantQuestions: bulletFromText(rawValueOf("taxAccountantQuestions")),
    bankQuestions: bulletFromText(rawValueOf("bankQuestions")),
    managementConcerns: bulletFromText(rawValueOf("managementConcerns")),
    futurePlans: bulletFromText(rawValueOf("futurePlans")),
    checklist: checklistMarkdown()
  };
}

function createTaxMemo() {
  const data = commonData();
  return `# 税理士相談メモ

## 基本情報
- 会社名：${data.companyName}
- 業種：${data.industry}
- 決算月：${data.closingMonth}
- 区分：${data.businessType}
- 顧問税理士の有無：${data.hasTaxAccountant}
- 月次試算表の作成状況：${data.monthlyTrialBalance}
- 現在の会計入力状況：${data.accountingStatus}

## 業績見込み
- 今期売上見込み：${data.currentSales}
- 今期粗利見込み：${data.currentGrossProfit}
- 販売管理費見込み：${data.sgaEstimate}
- 営業利益見込み：${data.operatingProfit}
- 前年売上：${data.previousSales}
- 前年営業利益：${data.previousOperatingProfit}

### 大口売上予定
${data.largeSalesPlan}

### 大口支出予定
${data.largeExpensePlan}

## 資金繰り状況
- 現預金残高：${data.cashBalance}
- 月間固定費：${data.monthlyFixedCost}
- 借入金返済月額：${data.monthlyLoanRepayment}
- 納税資金の準備状況：${data.taxPaymentReserve}
- 金融機関への相談予定：${data.bankConsultationPlan}

### 今後3か月の大口支払予定
${data.largePaymentsNext3Months}

## 決算前に確認したい項目
${data.checklist}

## 税理士へ確認したい事項
${data.taxAccountantQuestions}

## 準備すべき資料
- 月次試算表、総勘定元帳、売掛金・買掛金の一覧
- 現預金残高、借入金返済予定、資金繰り表
- 大口売上・大口支出の予定が分かる資料
- 在庫、固定資産、保険契約、補助金・助成金に関する資料
- その他、税理士から依頼された資料

## 注意事項
本メモは税務判断を行うものではなく、税理士へ相談するための整理資料です。具体的な税務処理、申告、届出、税額計算については税理士等の専門家へご確認ください。`;
}

function createManagementMemo() {
  const data = commonData();
  return `# 経営者向け 決算前確認メモ

## 現在の着地見込み
- 今期売上見込み：${data.currentSales}
- 今期粗利見込み：${data.currentGrossProfit}
- 販売管理費見込み：${data.sgaEstimate}
- 営業利益見込み：${data.operatingProfit}
- 前年売上：${data.previousSales}
- 前年営業利益：${data.previousOperatingProfit}

## 資金繰り上の確認事項
- 現預金残高：${data.cashBalance}
- 月間固定費：${data.monthlyFixedCost}
- 借入金返済月額：${data.monthlyLoanRepayment}
- 納税資金の準備状況：${data.taxPaymentReserve}
- 今後3か月の大口支払予定：
${data.largePaymentsNext3Months}

## 未整理の可能性がある項目
${data.checklist}

## 顧問税理士へ確認すること
${data.taxAccountantQuestions}

## 金融機関へ相談する可能性があること
${data.bankQuestions}

## 次のアクション
- 月次試算表や資金繰り資料の更新状況を確認しましょう。
- 納税資金の準備状況を確認しましょう。
- 税務上の取扱いは専門家へご相談ください。
- 必要に応じて、金融機関へ相談するための資金繰りメモを整理しましょう。`;
}

function createBankMemo() {
  const data = commonData();
  return `# 金融機関相談メモ

## 会社概要
- 会社名：${data.companyName}
- 業種：${data.industry}
- 決算月：${data.closingMonth}
- 区分：${data.businessType}

## 今期業績見込み
- 今期売上見込み：${data.currentSales}
- 今期粗利見込み：${data.currentGrossProfit}
- 販売管理費見込み：${data.sgaEstimate}
- 営業利益見込み：${data.operatingProfit}
- 大口売上予定：
${data.largeSalesPlan}

## 資金繰り状況
- 現預金残高：${data.cashBalance}
- 月間固定費：${data.monthlyFixedCost}
- 今後3か月の大口支払予定：
${data.largePaymentsNext3Months}

## 借入返済状況
- 借入金返済月額：${data.monthlyLoanRepayment}
- 金融機関への相談予定：${data.bankConsultationPlan}

## 今後の投資・支出予定
${data.futurePlans}

## 納税資金の準備状況
- 準備状況：${data.taxPaymentReserve}
- 税務上の取扱いや納税資金の見通しは、税理士等の専門家へ確認してください。

## 相談したい事項
${data.bankQuestions}

## 補足
本メモは資金繰り、返済予定、相談事項を整理するための資料です。税務判断や税額計算を行うものではありません。`;
}

function setStatus(message) {
  document.getElementById("statusMessage").textContent = message;
}

function generateMemo(type) {
  currentMemoType = type;
  const output = document.getElementById("markdownOutput");
  const generators = {
    tax: createTaxMemo,
    management: createManagementMemo,
    bank: createBankMemo
  };
  output.value = generators[type]();
  setStatus("Markdownメモを作成しました。");
}

async function copyMarkdown() {
  const output = document.getElementById("markdownOutput");
  if (!output.value.trim()) {
    setStatus("先にメモを作成してください。");
    return;
  }

  try {
    await navigator.clipboard.writeText(output.value);
    setStatus("クリップボードへコピーしました。");
  } catch (error) {
    output.select();
    document.execCommand("copy");
    setStatus("コピー処理を実行しました。");
  }
}

function downloadMarkdown() {
  const output = document.getElementById("markdownOutput");
  if (!output.value.trim()) {
    setStatus("先にメモを作成してください。");
    return;
  }

  const blob = new Blob([output.value], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileNames[currentMemoType] || "memo-japan.md";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  setStatus(".mdファイルをダウンロードしました。");
}

function buildChecklist() {
  const container = document.getElementById("checklist");
  checklistItems.forEach((item) => {
    const label = document.createElement("label");
    label.className = "check-item";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "checklist";
    input.value = item;

    const text = document.createElement("div");
    text.innerHTML = `${item}<br><span>税理士へ確認するための材料として整理します。</span>`;

    label.append(input, text);
    container.appendChild(label);
  });
}

function bindEvents() {
  document.querySelectorAll("[data-memo]").forEach((button) => {
    button.addEventListener("click", () => generateMemo(button.dataset.memo));
  });

  document.getElementById("copyMarkdown").addEventListener("click", copyMarkdown);
  document.getElementById("downloadMarkdown").addEventListener("click", downloadMarkdown);
  document.getElementById("readinessForm").addEventListener("reset", () => {
    setTimeout(() => {
      document.getElementById("markdownOutput").value = "";
      setStatus("入力内容をリセットしました。");
    }, 0);
  });

  fields.forEach((id) => {
    const element = document.getElementById(id);
    if (element && moneyFields.has(id)) {
      element.addEventListener("blur", () => {
        if (element.value !== "" && !Number.isFinite(Number(element.value))) {
          element.value = "";
        }
      });
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  buildChecklist();
  bindEvents();
});
