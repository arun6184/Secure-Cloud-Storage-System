import { useState } from "react";
import { Icon, Segment, Form } from "semantic-ui-react";
import { Button } from "react-bootstrap";

const Login = ({ setUser }) => {
  const [email, setEmail] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    if (email) {
      // Create a mock user object similar to Firebase Auth
      const userObj = {
        email: email,
        displayName: email.split('@')[0],
        photoURL: "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y"
      };
      setUser(userObj);
    }
  };

  return (
    <div className="vh p-4 bg-info d-flex justify-content-center align-items-center">
      <div className="h-75 mx-auto col-xs-12 col-sm-10 col-md-8 col-lg-6">
        <Segment placeholder className="h-100">
          <div className="text-info h-100 d-flex flex-column justify-content-center align-items-center">
            <div className="pt-4 pb-4 text-center">
              <h2 className="mb-1">
                <Icon name="cloud" className="mr-3" />
                Secure Store
              </h2>
              the secure cloud storage solution
            </div>
            
            <Form onSubmit={handleLogin} className="w-75">
              <Form.Field>
                <input 
                  placeholder='Enter your Email' 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ marginBottom: '10px' }}
                />
              </Form.Field>
              <Button variant="info" type="submit" className="w-100">
                <div className="p-2 text-center">
                  <Icon name="sign-in" className="mr-3" />
                  Sign In Locally
                </div>
              </Button>
            </Form>

            <div className="mt-4 text-muted">
                <small>No password required for initial identity - your <b>Vault Password</b> will secure your keys next.</small>
            </div>
          </div>
        </Segment>
      </div>
    </div>
  );
};

export default Login;
