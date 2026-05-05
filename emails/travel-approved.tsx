// emails/travel-approved.tsx
import {
    Body, Container, Head, Heading, Hr, Html,
    Preview, Section, Text,
} from "@react-email/components"

interface TravelApprovedEmailProps {
    employeeName: string
    destination: string
    startDate: string
    endDate: string
    approverName: string
    comments?: string
}

export function TravelApprovedEmail({
    employeeName,
    destination,
    startDate,
    endDate,
    approverName,
    comments,
}: TravelApprovedEmailProps) {
    return (
        <Html>
            <Head />
            <Preview>Your travel request to {destination} has been approved</Preview>
            <Body style={{ backgroundColor: "#f4f4f5", fontFamily: "sans-serif" }}>
                <Container style={{ maxWidth: "560px", margin: "40px auto", backgroundColor: "#ffffff", borderRadius: "8px", padding: "32px" }}>

                    <Heading style={{ fontSize: "20px", color: "#18181b", marginBottom: "8px" }}>
                        ✅ Travel Request Approved
                    </Heading>

                    <Text style={{ color: "#52525b", fontSize: "15px" }}>
                        Hi {employeeName},
                    </Text>

                    <Text style={{ color: "#52525b", fontSize: "15px" }}>
                        Your travel request has been <strong>approved</strong> by {approverName}.
                    </Text>

                    <Section style={{ backgroundColor: "#f4f4f5", borderRadius: "6px", padding: "16px", margin: "20px 0" }}>
                        <Text style={{ margin: "0 0 6px", fontSize: "13px", color: "#71717a" }}>Destination</Text>
                        <Text style={{ margin: "0 0 12px", fontSize: "15px", fontWeight: "600", color: "#18181b" }}>{destination}</Text>

                        <Text style={{ margin: "0 0 6px", fontSize: "13px", color: "#71717a" }}>Travel dates</Text>
                        <Text style={{ margin: "0", fontSize: "15px", fontWeight: "600", color: "#18181b" }}>
                            {startDate} – {endDate}
                        </Text>
                    </Section>

                    {comments && (
                        <>
                            <Text style={{ color: "#52525b", fontSize: "14px", fontWeight: "600" }}>
                                Note from {approverName}:
                            </Text>
                            <Text style={{ color: "#52525b", fontSize: "14px", fontStyle: "italic" }}>
                                "{comments}"
                            </Text>
                        </>
                    )}

                    <Hr style={{ borderColor: "#e4e4e7", margin: "24px 0" }} />
                    <Text style={{ color: "#a1a1aa", fontSize: "12px" }}>
                        WMS — Workforce Management System
                    </Text>
                </Container>
            </Body>
        </Html>
    )
}