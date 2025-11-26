'use client';

import { useState } from 'react';

export default function RegisterPage() {
  const [password, setPassword] = useState('');
  const [nisn, setNisn] = useState('');
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: password.trim(),
        nisn: nisn.trim(),
        fullName: fullName.trim(),
        className: className.trim(),
      }),
    });

    const data = await res.json();

    if (res.ok) {
      setMessage(`Success! User ID: ${data.userId}`);
      setPassword('');
      setNisn('');
      setFullName('');
      setClassName('');
    } else {
      setMessage(`Error in ${data.field ?? 'form'}: ${data.error}`);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '0 auto', padding: 20 }}>
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="NISN"
          value={nisn}
          onChange={(e) => setNisn(e.target.value)}
          required
        />
        <input
          placeholder="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        <select
          value={className}
          onChange={(e) => setClassName(e.target.value)}
          required
        >
          <option value="">-- Select Class --</option>

          {/* === KELAS 10 (X) === */}
          <optgroup label="X Class">
            <option value="X RPL 1">X RPL 1</option>
            <option value="X RPL 2">X RPL 2</option>
            <option value="X RPL 3">X RPL 3</option>
            <option value="X RPL 4">X RPL 4</option>
            <option value="X RPL 5">X RPL 5</option>

            <option value="X TKJ 1">X TKJ 1</option>
            <option value="X TKJ 2">X TKJ 2</option>
            <option value="X TKJ 3">X TKJ 3</option>
            <option value="X TKJ 4">X TKJ 4</option>

            <option value="X BC 1">X BC 1</option>
            <option value="X BC 2">X BC 2</option>
            <option value="X BC 3">X BC 3</option>

            <option value="X ANM 1">X ANM 1</option>
            <option value="X ANM 2">X ANM 2</option>

            <option value="X TE">X TE</option>
          </optgroup>

          {/* === KELAS 11 === */}
          <optgroup label="XI Class">
            <option value="XI RPL 1">XI RPL 1</option>
            <option value="XI RPL 2">XI RPL 2</option>
            <option value="XI RPL 3">XI RPL 3</option>
            <option value="XI RPL 4">XI RPL 4</option>
            <option value="XI RPL 5">XI RPL 5</option>

            <option value="XI TKJ 1">XI TKJ 1</option>
            <option value="XI TKJ 2">XI TKJ 2</option>
            <option value="XI TKJ 3">XI TKJ 3</option>
            <option value="XI TKJ 4">XI TKJ 4</option>

            <option value="XI BC 1">XI BC 1</option>
            <option value="XI BC 2">XI BC 2</option>
            <option value="XI BC 3">XI BC 3</option>

            <option value="XI ANM 1">XI ANM 1</option>
            <option value="XI ANM 2">XI ANM 2</option>

            <option value="XI TE">XI TE</option>
          </optgroup>

          {/* === KELAS 12 === */}
          <optgroup label="XII Class">
            <option value="XII RPL 1">XII RPL 1</option>
            <option value="XII RPL 2">XII RPL 2</option>
            <option value="XII RPL 3">XII RPL 3</option>
            <option value="XII RPL 4">XII RPL 4</option>
            <option value="XII RPL 5">XII RPL 5</option>

            <option value="XII TKJ 1">XII TKJ 1</option>
            <option value="XII TKJ 2">XII TKJ 2</option>
            <option value="XII TKJ 3">XII TKJ 3</option>
            <option value="XII TKJ 4">XII TKJ 4</option>

            <option value="XII BC 1">XII BC 1</option>
            <option value="XII BC 2">XII BC 2</option>
            <option value="XII BC 3">XII BC 3</option>

            <option value="XII ANM 1">XII ANM 1</option>
            <option value="XII ANM 2">XII ANM 2</option>

            <option value="XII TE">XII TE</option>
          </optgroup>
        </select>

        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Register</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}
