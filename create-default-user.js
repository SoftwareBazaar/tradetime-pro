const { createClient } = require('@supabase/supabase-js');

// Replace these with your actual Supabase credentials
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function createDefaultUser() {
  try {
    // Create user with email/password
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: 'default@tradetimepro.com',
      password: 'defaultpassword123',
    });

    if (authError) {
      console.error('Auth error:', authError);
      return;
    }

    console.log('User created successfully:', authData.user);

    // Create profile record
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          id: authData.user.id,
          email: authData.user.email,
          timezone: 'UTC',
          subscription_tier: 'free',
        }
      ]);

    if (profileError) {
      console.error('Profile creation error:', profileError);
    } else {
      console.log('Profile created successfully:', profileData);
    }

  } catch (error) {
    console.error('Error creating default user:', error);
  }
}

createDefaultUser(); 