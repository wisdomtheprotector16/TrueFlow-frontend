"use client";

import React from "react";
import styled from "styled-components";

const Button = ({ 
  children, 
  variant = "normal", 
  onClick, 
  className,
  ...props 
}) => {
  // Convert children to string and split into characters for animation
  const text = typeof children === 'string' ? children : children?.toString() || '';
  const characters = text.split('').map((char, index) => (
    <i key={index}>{char === ' ' ? '\u00A0' : char}</i>
  ));

  return (
    <StyledWrapper className={className}>
      <StyledButton 
        variant={variant} 
        onClick={onClick} 
        alt={text}
        {...props}
      >
        {characters}
      </StyledButton>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  display: inline-block;
`;

const StyledButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 10px 20px;
  font-size: 16px;
  font-weight: bold;
  text-transform: uppercase;
  border: 1px solid transparent;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.2s ease-in-out;

  /* Normal variant styles */
  ${props => props.variant === 'normal' && `
    background: #ff7a01;
    color: #001925;
    border-radius: 4px;
    box-shadow: hsl(28deg 100% 30%) 0px 7px 0px 0px;

    &:hover {
      background: transparent;
      border: 1px solid #ff7a01;
      color: #ff7a01;
    }

    &:active {
      box-shadow: none;
      transform: translateY(7px);
      transition: 35ms cubic-bezier(.5, .7, .4, 1);
    }

    &:before {
      color: #001925;
    }

    &:hover:before {
      color: #ff7a01;
    }

    & i {
      color: #001925;
    }

    &:hover i {
      color: #ff7a01;
    }
  `}

  /* Special variant styles */
  ${props => props.variant === 'special' && `
    background: #001925;
    color: #ff7a01;
    border-radius: 4px;
    filter: drop-shadow(1px 1px 0px #ff7a01);
    clip-path: polygon(
      0 0,
      100% 0,
      100% calc(100% - 10px),
      calc(100% - 10px) 100%,
      0 100%
    );
    box-shadow: hsl(28deg 100% 30%) 0px 7px 0px 0px;

    &:hover {
      background: #ff7a01;
      color: #001925;
    }

    &:active {
      box-shadow: none;
      transform: translateY(7px);
      transition: 35ms cubic-bezier(.5, .7, .4, 1);
    }

    &:before {
      color: #ff7a01;
    }

    &:hover:before {
      color: #001925;
    }

    & i {
      color: #ff7a01;
    }

    &:hover i {
      color: #001925;
    }
  `}

  /* Animated text effect */
  &:before {
    content: attr(alt);
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    inset: 0;
    font-size: 15px;
    font-weight: bold;
    letter-spacing: 2px;
    opacity: 1;
    transition: all 0.2s ease;
  }

  &:hover:before {
    transition: all 0.1s;
    transform: translateY(100%);
    opacity: 0;
  }

  & i {
    font-size: 15px;
    font-weight: bold;
    letter-spacing: 2px;
    font-style: normal;
    transition: all 2s ease;
    transform: translateY(-20px);
    opacity: 0;
  }

  &:hover i {
    transition: all 0.2s ease;
    transform: translateY(0px);
    opacity: 1;
  }

  /* Staggered animation delays for each character */
  &:hover i:nth-child(1) { transition-delay: 0.045s; }
  &:hover i:nth-child(2) { transition-delay: calc(0.045s * 2); }
  &:hover i:nth-child(3) { transition-delay: calc(0.045s * 3); }
  &:hover i:nth-child(4) { transition-delay: calc(0.045s * 4); }
  &:hover i:nth-child(5) { transition-delay: calc(0.045s * 5); }
  &:hover i:nth-child(6) { transition-delay: calc(0.045s * 6); }
  &:hover i:nth-child(7) { transition-delay: calc(0.045s * 7); }
  &:hover i:nth-child(8) { transition-delay: calc(0.045s * 8); }
  &:hover i:nth-child(9) { transition-delay: calc(0.045s * 9); }
  &:hover i:nth-child(10) { transition-delay: calc(0.045s * 10); }
  &:hover i:nth-child(11) { transition-delay: calc(0.045s * 11); }
  &:hover i:nth-child(12) { transition-delay: calc(0.045s * 12); }
  &:hover i:nth-child(13) { transition-delay: calc(0.045s * 13); }
  &:hover i:nth-child(14) { transition-delay: calc(0.045s * 14); }
  &:hover i:nth-child(15) { transition-delay: calc(0.045s * 15); }
  &:hover i:nth-child(16) { transition-delay: calc(0.045s * 16); }
  &:hover i:nth-child(17) { transition-delay: calc(0.045s * 17); }
  &:hover i:nth-child(18) { transition-delay: calc(0.045s * 18); }
  &:hover i:nth-child(19) { transition-delay: calc(0.045s * 19); }
  &:hover i:nth-child(20) { transition-delay: calc(0.045s * 20); }
`;

// Usage example component
export function ButtonExample  () {
  return (
    <div style={{ display: 'flex', gap: '10px', padding: '20px' }}>
      <Button variant="normal" onClick={() => console.log('Send clicked')}>
        Send
      </Button>
      <Button variant="special" onClick={() => console.log('Reset clicked')}>
        Reset
      </Button>
    </div>
  );
};

export default Button;