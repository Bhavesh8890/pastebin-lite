export function getNow(testNowMsHeader?: string | null): number {
    if (process.env.TEST_MODE === '1' && testNowMsHeader) {
        const testTime = parseInt(testNowMsHeader, 10);
        if (!isNaN(testTime)) {
            return testTime;
        }
    }
    return Date.now();
}
