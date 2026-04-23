import MainImg from "../images/chooseUs/main.png";
import Box1 from "../images/chooseUs/icon1.png";
import Box2 from "../images/chooseUs/icon2.png";
import Box3 from "../images/chooseUs/icon3.png";
import { Box, Button, Card, CardContent, Container, Grid, Stack, Typography } from "@mui/material";

const benefits = [
  {
    icon: Box1,
    title: "Cross-country ready",
    copy: "Built for highway trips, weekend getaways, and a simple, secure booking flow.",
  },
  {
    icon: Box2,
    title: "Transparent pricing",
    copy: "No hidden fees, no clutter, and all essential rental details surfaced upfront in INR.",
  },
  {
    icon: Box3,
    title: "Trusted by renters",
    copy: "A cleaner checkout journey with blockchain-backed booking confirmation.",
  },
];

function ChooseUs() {
  return (
    <>
      <Box component="section" id="choose-section" sx={{ py: { xs: 8, md: 10 } }}>
        <Container maxWidth={false}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} lg={6}>
              <Box
                component="img"
                src={MainImg}
                alt="car_img"
                sx={{ width: "100%", maxWidth: 640, display: "block", mx: "auto", filter: "drop-shadow(0 30px 50px rgba(0,0,0,0.3))" }}
              />
            </Grid>
            <Grid item xs={12} lg={6}>
              <Stack spacing={3}>
                <Box sx={{ maxWidth: 760 }}>
                  <Typography variant="overline" sx={{ color: "primary.main", fontWeight: 800, letterSpacing: "0.2em" }}>
                    Why choose us
                  </Typography>
                  <Typography variant="h2" sx={{ mt: 1, mb: 1.5 }}>
                    Premium value, clearer decisions.
                  </Typography>
                  <Typography color="text.secondary">
                    Discover a sharper rental experience with upfront pricing, standout vehicles, and a checkout path designed to feel fast and modern for Indian renters.
                  </Typography>
                </Box>

                <Stack spacing={2}>
                  {benefits.map((benefit) => (
                    <Card
                      key={benefit.title}
                      elevation={0}
                      sx={{
                        borderRadius: 2.5,
                        bgcolor: "rgba(10, 18, 32, 0.7)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
                      }}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Stack direction="row" spacing={2} alignItems="flex-start">
                          <Box component="img" src={benefit.icon} alt={benefit.title} sx={{ width: 54, height: 54 }} />
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5 }}>
                              {benefit.title}
                            </Typography>
                            <Typography color="text.secondary">{benefit.copy}</Typography>
                          </Box>
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>

                <Button href="#pick-section" variant="outlined" size="large" sx={{ alignSelf: "flex-start" }}>
                  Explore fleet
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </>
  );
}

export default ChooseUs;
