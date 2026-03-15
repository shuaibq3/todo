import { useState } from 'react';
import { TextInput, PasswordInput, Button, Paper, Title, Container, Text, Anchor } from '@mantine/core';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import type { CreateUserRequest } from '@todo/common';

export default function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data: CreateUserRequest = { username, password, name };
      await axios.post('http://localhost:3000/api/v1/user', data);
      navigate('/login');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center">
        Create an account
      </Title>
      <Text c="dimmed" size="sm" ta="center" mt={5}>
        Already have an account?{' '}
        <Anchor size="sm" component={Link} to="/login">
          Sign in
        </Anchor>
      </Text>

      <Paper withBorder shadow="md" p={30} mt={30} radius="md">
        <form onSubmit={handleRegister}>
          <TextInput 
            label="Name" 
            placeholder="Your full name" 
            required 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
          />
          <TextInput 
            label="Username" 
            placeholder="Desired username" 
            required 
            mt="md"
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            // In a better UX, we could live check the availability here targeting /api/v1/user/check/:username
          />
          <PasswordInput 
            label="Password" 
            placeholder="Your password" 
            required 
            mt="md" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
          />
          {error && <Text c="red" size="sm" mt="sm">{error}</Text>}
          <Button fullWidth mt="xl" type="submit" loading={loading}>
            Register
          </Button>
        </form>
      </Paper>
    </Container>
  );
}
