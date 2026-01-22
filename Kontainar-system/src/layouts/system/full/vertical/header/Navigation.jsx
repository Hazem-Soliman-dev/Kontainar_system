import { Link } from 'react-router-dom';
import { Button } from '@mui/material';
const Navigation = () => {
  return (
    <>
      <Button
        color="inherit"
        sx={{ color: (theme) => theme.palette.text.secondary }}
        variant="text"
        to="/"
        component={Link}
      >
        المتجر
      </Button>
      <Button
        color="inherit"
        sx={{ color: (theme) => theme.palette.text.secondary }}
        variant="text"
        to="/admin"
        component={Link}
      >
        لوحة التحكم
      </Button>
    </>
  );
};
export default Navigation;
