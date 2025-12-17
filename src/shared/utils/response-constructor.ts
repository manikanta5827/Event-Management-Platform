

const sendResponse = (statusCode: number,body: { status: string; message: string }) => {
  return {
    statusCode: statusCode,
    body: JSON.stringify(body),
  };
}

export default sendResponse;