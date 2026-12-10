/*
    Document Status Rules

    Only returns:

    Complete
    Incomplete

*/

export function getTravelOrderStatus(data) {
  if (
    data.clearance &&
    data.approved === true &&
    data.cancelled !== true &&
    data.certificate_of_appearance
  ) {
    return "Complete";
  }

  return "Incomplete";
}

export function getLeaveStatus(data) {
  if (data.approved === true && data.cancelled !== true) {
    return "Complete";
  }

  return "Incomplete";
}

export function getSpecialOrderStatus(data) {
  return "Complete";
}

export function getDTRStatus(data) {
  if (data.supervisor_signature) {
    return "Complete";
  }

  return "Incomplete";
}

export function getAccomplishmentStatus(data) {
  if (data.supervisor_signature) {
    return "Complete";
  }

  return "Incomplete";
}

export function getUploadStatus(data) {
  if (data.file) {
    return "Complete";
  }

  return "Incomplete";
}

export function getDocumentStatus(document) {
  if (!document || !document.data) {
    return "Incomplete";
  }

  switch (document.type) {
    case "travel_order":
      return getTravelOrderStatus(document.data);

    case "leave":
      return getLeaveStatus(document.data);

    case "special_order":
      return getSpecialOrderStatus(document.data);

    case "dtr":
      return getDTRStatus(document.data);

    case "accomplishment":
      return getAccomplishmentStatus(document.data);

    case "upload":
      return getUploadStatus(document.data);

    default:
      return "Incomplete";
  }
}
