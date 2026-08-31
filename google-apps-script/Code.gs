const SHEET_NAME = "Cancellation";

function doGet() {
  return json({ success: true, message: "Home Construction Cancellation API is running" });
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    const action = body.action || "create";

    if (action === "create") {
      return createCancellation(body.data || {});
    }

    return json({ success: false, message: "Unknown action" });
  } catch (error) {
    return json({ success: false, message: error.message });
  }
}

function createCancellation(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "date", "category", "material name", "quantity",
      "unit", "rate", "transforte", "total amount", "created at"
    ]);
  }

  sheet.appendRow([
    data.date || "",
    data.category || "",
    data.materialName || "",
    Number(data.quantity || 0),
    data.unit || "",
    Number(data.rate || 0),
    Number(data.transport || 0),
    Number(data.totalAmount || 0),
    new Date()
  ]);

  return json({ success: true, message: "Saved to Google Sheet" });
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}