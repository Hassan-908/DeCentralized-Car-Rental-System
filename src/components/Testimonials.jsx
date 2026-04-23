import Img2 from "../images/testimonials/pfp1.jpg";
import Img3 from "../images/testimonials/pfp2.jpg";
import { Avatar, Box, Card, CardContent, Container, Grid, Stack, Typography } from "@mui/material";

const testimonials = [
  {
    image: Img2,
    name: "John Doe",
    city: "Mumbai",
    quote: "We rented a car from this website and had an amazing experience. Booking was quick, the rates were fair, and everything felt polished.",
  },
  {
    image: Img3,
    name: "Jane Doe",
    city: "Bangalore",
    quote: "The car was in great condition and the checkout flow was easy to trust. It felt like a premium rental app from the first click.",
  },
];

function Testimonials() {
  return (
    <>
      <Box component="section" id="testimonials-section" sx={{ py: { xs: 8, md: 10 } }}>
        <Container maxWidth={false}>
          <Stack spacing={4}>
            <Box sx={{ maxWidth: 760 }}>
              <Typography variant="overline" sx={{ color: "primary.main", fontWeight: 800, letterSpacing: "0.2em" }}>
                Customer stories
              </Typography>
              <Typography variant="h2" sx={{ mt: 1, mb: 1.5 }}>
                Loved by renters who want speed and clarity.
              </Typography>
              <Typography color="text.secondary">
                Real feedback from people who used the app to book trips in Mumbai, Bangalore, and beyond without the usual rental-site clutter.
              </Typography>
            </Box>

            <Grid container spacing={3}>
              {testimonials.map((item) => (
                <Grid item xs={12} md={6} key={item.name}>
                  <Card
                    elevation={0}
                    sx={{
                      height: "100%",
                      borderRadius: 2.5,
                      bgcolor: "rgba(10, 18, 32, 0.72)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
                    }}
                  >
                    <CardContent sx={{ p: 3.5 }}>
                      <Stack spacing={3}>
                        <Box sx={{ color: "primary.main", fontSize: 44, lineHeight: 1 }}>
                          <i className="fa-solid fa-quote-right"></i>
                        </Box>
                        <Typography variant="h6" sx={{ lineHeight: 1.65, color: "text.primary" }}>
                          {item.quote}
                        </Typography>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Avatar src={item.image} alt={item.name} sx={{ width: 54, height: 54 }} />
                          <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                              {item.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {item.city}
                            </Typography>
                          </Box>
                        </Stack>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Stack>
        </Container>
      </Box>
    </>
  );
}

export default Testimonials;
