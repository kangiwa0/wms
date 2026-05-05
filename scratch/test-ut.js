
async function run() {
    try {
        const res = await fetch("http://localhost:3000/api/uploadthing?actionType=upload&slug=receiptUploader", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                files: [
                    { name: "test.jpg", size: 1000, type: "image/jpeg" }
                ]
            })
        });
        const text = await res.text();
        console.log("Status:", res.status);
        console.log("Response:", text);
    } catch (e) {
        console.error(e);
    }
}
run();
