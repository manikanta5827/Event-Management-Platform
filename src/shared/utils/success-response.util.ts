

const sendResponse = (statusCode: number,body: Record<string, string>) => {
  return {
    statusCode: statusCode,
    body: JSON.stringify(body),
  };
}

export default sendResponse;