import React, { Component, createContext } from "react";

export const UserContext = createContext({ user: null });

class UserProvider extends Component {
  state = {
    user: JSON.parse(localStorage.getItem('user')) || null,
  };

  setUser = (user) => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
    this.setState({ user });
  }

  render() {
    return (
      <UserContext.Provider value={this.state.user}>
        {React.Children.map(this.props.children, child => {
            return React.cloneElement(child, { setUser: this.setUser });
        })}
      </UserContext.Provider>
    );
  }
}
export default UserProvider;
