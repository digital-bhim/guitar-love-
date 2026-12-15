import { google } from "googleapis";
import type { CompleteOrder } from "@/lib/order-schema";

const headers = [
  "Order ID", "Date & Time", "Customer Name", "Phone Number", "Email Address",
  "Exact Location", "Product Name", "Quantity", "Price Per Piece", "Total Price",
  "Payment Method", "Order Status", "Notes",
];

const colors = {
  black: { red: 0.067, green: 0.067, blue: 0.067 },
  gold: { red: 0.831, green: 0.651, blue: 0.29 },
  cream: { red: 0.961, green: 0.945, blue: 0.91 },
  warmWhite: { red: 0.995, green: 0.988, blue: 0.969 },
  softGold: { red: 0.969, green: 0.918, blue: 0.804 },
  orderYellow: { red: 1, green: 0.965, blue: 0.72 },
  green: { red: 0.82, green: 0.93, blue: 0.84 },
  blue: { red: 0.82, green: 0.9, blue: 0.98 },
  red: { red: 0.96, green: 0.82, blue: 0.8 },
};

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing server environment variable: ${name}`);
  return value;
}

function statusRule(sheetId: number, status: string, backgroundColor: typeof colors.gold) {
  return {
    addConditionalFormatRule: {
      index: 0,
      rule: {
        ranges: [{ sheetId, startRowIndex: 1, endRowIndex: 1000, startColumnIndex: 11, endColumnIndex: 12 }],
        booleanRule: {
          condition: { type: "CUSTOM_FORMULA", values: [{ userEnteredValue: `=$L2="${status}"` }] },
          format: { backgroundColor, textFormat: { bold: true, foregroundColor: colors.black } },
        },
      },
    },
  };
}

async function prepareOrderSheet(
  sheets: ReturnType<typeof google.sheets>,
  spreadsheetId: string,
  tabName: string,
) {
  let metadata = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "sheets(properties(sheetId,title,gridProperties),bandedRanges,conditionalFormats)",
  });
  let sheet = metadata.data.sheets?.find((item) => item.properties?.title === tabName);

  if (!sheet?.properties?.sheetId) {
    const created = await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [{
          addSheet: {
            properties: {
              title: tabName,
              gridProperties: { rowCount: 1000, columnCount: 13 },
              tabColorStyle: { rgbColor: colors.gold },
            },
          },
        }],
      },
    });
    const properties = created.data.replies?.[0]?.addSheet?.properties;
    if (!properties?.sheetId) throw new Error(`Could not create the ${tabName} sheet tab.`);
    metadata = await sheets.spreadsheets.get({
      spreadsheetId,
      fields: "sheets(properties(sheetId,title,gridProperties),bandedRanges,conditionalFormats)",
    });
    sheet = metadata.data.sheets?.find((item) => item.properties?.sheetId === properties.sheetId);
  }

  const sheetId = sheet?.properties?.sheetId;
  if (sheetId === undefined || sheetId === null) throw new Error(`Could not access the ${tabName} sheet tab.`);
  const hasBanding = Boolean(sheet?.bandedRanges?.length);
  const hasConditionalFormatting = Boolean(sheet?.conditionalFormats?.length);
  const requests: object[] = [
    {
      updateSpreadsheetProperties: {
        properties: { timeZone: "Asia/Kathmandu" },
        fields: "timeZone",
      },
    },
    {
      updateSheetProperties: {
        properties: { sheetId, gridProperties: { frozenRowCount: 1, hideGridlines: true }, tabColorStyle: { rgbColor: colors.gold } },
        fields: "gridProperties.frozenRowCount,gridProperties.hideGridlines,tabColorStyle",
      },
    },
  ];

  if (!hasBanding) {
    requests.push({
      addBanding: {
        bandedRange: {
          range: { sheetId, startRowIndex: 0, endRowIndex: 1000, startColumnIndex: 0, endColumnIndex: 13 },
          rowProperties: {
            headerColor: colors.black,
            firstBandColor: colors.warmWhite,
            secondBandColor: colors.cream,
          },
        },
      },
    });
  }

  requests.push(
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: 13 },
        cell: {
          userEnteredFormat: {
            backgroundColor: colors.black,
            horizontalAlignment: "CENTER",
            verticalAlignment: "MIDDLE",
            wrapStrategy: "WRAP",
            textFormat: { foregroundColor: colors.cream, bold: true, fontFamily: "Arial", fontSize: 10 },
          },
        },
        fields: "userEnteredFormat",
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 1, endRowIndex: 1000, startColumnIndex: 0, endColumnIndex: 13 },
        cell: {
          userEnteredFormat: {
            backgroundColor: colors.orderYellow,
            verticalAlignment: "MIDDLE",
            textFormat: { foregroundColor: colors.black, fontFamily: "Arial", fontSize: 10 },
          },
        },
        fields: "userEnteredFormat.backgroundColor,userEnteredFormat.verticalAlignment,userEnteredFormat.textFormat",
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 1, endRowIndex: 1000, startColumnIndex: 1, endColumnIndex: 2 },
        cell: { userEnteredFormat: { numberFormat: { type: "DATE_TIME", pattern: "dd mmm yyyy \"•\" hh:mm AM/PM" }, horizontalAlignment: "CENTER" } },
        fields: "userEnteredFormat.numberFormat,userEnteredFormat.horizontalAlignment",
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 1, endRowIndex: 1000, startColumnIndex: 8, endColumnIndex: 10 },
        cell: { userEnteredFormat: { numberFormat: { type: "CURRENCY", pattern: "\"NPR \"#,##0" }, horizontalAlignment: "RIGHT", textFormat: { bold: true, fontFamily: "Arial", fontSize: 10 } } },
        fields: "userEnteredFormat",
      },
    },
    {
      repeatCell: {
        range: { sheetId, startRowIndex: 1, endRowIndex: 1000, startColumnIndex: 5, endColumnIndex: 7 },
        cell: { userEnteredFormat: { wrapStrategy: "WRAP" } },
        fields: "userEnteredFormat.wrapStrategy",
      },
    },
    {
      setDataValidation: {
        range: { sheetId, startRowIndex: 1, endRowIndex: 1000, startColumnIndex: 11, endColumnIndex: 12 },
        rule: {
          condition: { type: "ONE_OF_LIST", values: ["New Order", "Order Confirmed", "Order Ongoing", "Delivered", "Cancelled"].map((userEnteredValue) => ({ userEnteredValue })) },
          inputMessage: "Choose the current order status",
          strict: true,
          showCustomUi: true,
        },
      },
    },
    {
      setBasicFilter: {
        filter: { range: { sheetId, startRowIndex: 0, endRowIndex: 1000, startColumnIndex: 0, endColumnIndex: 13 } },
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: "ROWS", startIndex: 0, endIndex: 1 },
        properties: { pixelSize: 42 }, fields: "pixelSize",
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: "ROWS", startIndex: 1, endIndex: 1000 },
        properties: { pixelSize: 34 }, fields: "pixelSize",
      },
    },
  );

  const columnWidths = [135, 185, 150, 130, 210, 250, 235, 80, 125, 125, 150, 145, 190];
  columnWidths.forEach((pixelSize, index) => requests.push({
    updateDimensionProperties: {
      range: { sheetId, dimension: "COLUMNS", startIndex: index, endIndex: index + 1 },
      properties: { pixelSize }, fields: "pixelSize",
    },
  }));

  if (!hasConditionalFormatting) {
    requests.push(
      statusRule(sheetId, "New Order", colors.softGold),
      statusRule(sheetId, "Order Confirmed", colors.blue),
      statusRule(sheetId, "Order Ongoing", colors.cream),
      statusRule(sheetId, "Delivered", colors.green),
      statusRule(sheetId, "Cancelled", colors.red),
    );
  }

  await sheets.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests } });
}

export async function saveOrderToSheet(order: CompleteOrder) {
  const spreadsheetId = required("GOOGLE_SHEET_ID");
  const tabName = required("GOOGLE_SHEET_TAB_NAME");
  const clientEmail = required("GOOGLE_SERVICE_ACCOUNT_EMAIL");
  const privateKey = required("GOOGLE_PRIVATE_KEY").replace(/\\n/g, "\n");
  const safeTab = `'${tabName.replace(/'/g, "''")}'`;
  const auth = new google.auth.JWT({ email: clientEmail, key: privateKey, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const sheets = google.sheets({ version: "v4", auth });

  await prepareOrderSheet(sheets, spreadsheetId, tabName);
  const existing = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${safeTab}!A1:M1` });
  if (!existing.data.values?.[0]?.length) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${safeTab}!A1:M1`,
      valueInputOption: "RAW",
      requestBody: { values: [headers] },
    });
  }

  const dateSerial = new Date(order.createdAt).getTime() / 86_400_000 + 25_569;
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${safeTab}!A:M`,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [[
        order.orderId, dateSerial, order.fullName, order.phone, order.email, order.location,
        order.productName, order.quantity, order.pricePerPiece, order.totalPrice,
        order.paymentMethod, order.orderStatus, order.notes,
      ]],
    },
  });

  // Sheets may drop pre-applied formats when appending a new physical row.
  // Reapplying the idempotent design guarantees every new order inherits the
  // date, currency, yellow rows, dropdown, filter, and status presentation.
  await prepareOrderSheet(sheets, spreadsheetId, tabName);
}
