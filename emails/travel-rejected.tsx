// emails/travel-rejected.tsx
import {
    Body, Container, Head, Heading, Hr, Html,
    Preview, Section, Text,
} from "@react-email/components"

interface TravelRejectedEmailProps {
    employeeName: string
    destination: string
    approverName: string
    comments?: string
}

export function TravelRejectedEmail({
    employeeName,
    destination,
    approverName,
    comments,
}: TravelRejectedEmailProps) {
    return (
        <Html>
            <Head />
            <Preview>Your travel request to {destination} was not approved</Preview>
            <Body style={{ backgroundColor: "#f4f4f5", fontFamily: "sans-serif" }}>
                <Container style={{ maxWidth: "560px", margin: "40px auto", backgroundColor: "#ffffff", borderRadius: "8px", padding: "32px" }}>

                    <Heading style={{ fontSize: "20px", color: "#18181b", marginBottom: "8px" }}>
                        ❌ Travel Request Not Approved
                    </Heading>

                    <Text style={{ color: "#52525b", fontSize: "15px" }}>
                        Hi {employeeName},
                    </Text>

                    <Text style={{ color: "#52525b", fontSize: "15px" }}>
                        Unfortunately your travel request to <strong>{destination}</strong> was
                        not approved by {approverName}.
                    </Text>

                    {comments && (
                        <Section style={{ backgroundColor: "#fef2f2", borderRadius: "6px", padding: "16px", margin: "20px 0", borderLeft: "3px solid #fca5a5" }}>
                            <Text style={{ margin: "0 0 6px", fontSize: "13px", color: "#71717a" }}>
                                Reason from {approverName}:
                            </Text>
                            <Text style={{ margin: "0", fontSize: "14px", color: "#18181b" }}>
                                {comments}
                            </Text>
                        </Section>
                    )}

                    <Text style={{ color: "#52525b", fontSize: "15px" }}>
                        You may submit a new request with updated details if needed.
                    </Text>

                    <Hr style={{ borderColor: "#e4e4e7", margin: "24px 0" }} />
                    <Text style={{ color: "#a1a1aa", fontSize: "12px" }}>
                        WMS — Workforce Management System
                    </Text>
                </Container>
            </Body>
        </Html>
    )
}