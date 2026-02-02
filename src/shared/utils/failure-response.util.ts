const sendErrorResponse = async (err: any) => {
    const errorMessage = err instanceof Error ? err.message : "Something went wrong";
    console.error(errorMessage);

    return {
        statusCode: 500,
        body: JSON.stringify({
            status: "failed",
            message: errorMessage
        }),
    };
}

export default sendErrorResponse;