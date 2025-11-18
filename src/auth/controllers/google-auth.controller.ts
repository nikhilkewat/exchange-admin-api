import {
  Controller,
  Get,
  Post,
  UseGuards,
  Request,
  Body,
  HttpStatus,
  Redirect,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiOkResponse,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from '../services/auth.service';
import { AuthResponseDto, GoogleTokenDto } from '../dto/auth.dto';


@ApiTags('Google Auth')
@Controller('auth/google')
export class GoogleAuthController {
  constructor(private readonly authService: AuthService) {}

  @Get()
  @ApiOperation({
    summary: 'Initiate Google OAuth login',
    description: 'Redirects user to Google OAuth consent screen',
  })
  @ApiResponse({
    status: 302,
    description: 'Redirect to Google OAuth',
  })
  @UseGuards(AuthGuard('google'))
  async googleLogin() {
    // Redirects to Google Login page
  }

  @Post('token')
  @ApiOperation({
    summary: 'Authenticate with Google ID token',
    description: 'Exchange Google ID token for application JWT token',
  })
  @ApiOkResponse({
    description: 'Successfully authenticated with Google token',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid Google token or authentication failed',
  })
  async loginWithGoogleToken(@Body() dto: GoogleTokenDto) {
    console.log('Received request body:', dto); // Debug log
    console.log('ID Token value:', dto?.idToken); // Debug log

    if (!dto || !dto.idToken) {
      throw new UnauthorizedException('idToken is required in request body');
    }

    return this.authService.loginWithGoogleToken(dto.idToken);
  }

  @Get('callback')
  @ApiOperation({
    summary: 'Google OAuth callback endpoint',
    description: 'Handles Google OAuth callback and completes authentication',
  })
  @ApiResponse({
    status: 200,
    description: 'OAuth callback processed successfully',
    content: {
      'text/html': {
        schema: {
          type: 'string',
          description: 'HTML page with authentication result',
        },
      },
    },
  })
  @UseGuards(AuthGuard('google'))
  async googleCallback(@Request() req) {
    console.log('Google OAuth callback received:', req.user);

    try {
      // For OAuth flow, we use the Google profile data directly
      const result = await this.authService.handleGoogleOAuthCallback(req.user);
      const { user, access_token, refresh_token } = result;

      // Redirect to frontend with token (or render success page)
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      return `
                <html>
                    <head><title>Google Login Success</title></head>
                    <body>
                        <h2>Google authentication successful!</h2>
                        <p>User: ${user.email}</p>
                        <p>You can close this window and return to the application.</p>
                        <script>
                            // Send message to parent window if this is a popup
                            if (window.opener) {
                                window.opener.postMessage({
                                    type: 'GOOGLE_AUTH_SUCCESS',
                                    user: ${JSON.stringify(user)},
                                    access_token: '${access_token}',
                                    refresh_token: '${refresh_token}'
                                }, '*');
                                window.close();
                            } else {
                                // Store tokens and redirect
                                localStorage.setItem('authToken', '${access_token}');
                                localStorage.setItem('refreshToken', '${refresh_token}');
                                window.location.href = '${frontendUrl}';
                            }
                        </script>
                    </body>
                </html>
            `;
    } catch (error) {
      console.error('Google OAuth callback error:', error);
      return `
                <html>
                    <head><title>Google Login Error</title></head>
                    <body>
                        <h2>Authentication Error</h2>
                        <p>There was an error processing your Google login.</p>
                        <p>Error: ${error.message}</p>
                        <a href="/">Try again</a>
                    </body>
                </html>
            `;
    }
  }
}
