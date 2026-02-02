

const sendResponse = (statusCode: number,body: Record<string, any>) => {
  return {
    statusCode: statusCode,
    body: JSON.stringify(body),
  };
}

export default sendResponse;