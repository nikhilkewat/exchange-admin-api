# Asset Management Module

This module provides CRUD operations for managing cryptocurrency assets and their associated blockchain information.

## Features

### Coins Management
- Create, read, update, and delete cryptocurrency information
- Pagination and search capabilities
- Soft delete functionality

### Chain Management
- Create, read, update, and delete blockchain information
- Search by chain name or chain ID
- Store chain-specific configuration like RPC URLs and block explorers

### Coin-Chains Management
- Create, read, update, and delete relationships between coins and chains
- Filter relationships by coin or chain
- Ensure data integrity with validation

## API Endpoints

### Coins
- `POST /asset-management/coins` - Create a new coin
- `GET /asset-management/coins` - Get all coins with pagination
- `GET /asset-management/coins/:id` - Get a specific coin by ID
- `PUT /asset-management/coins/:id` - Update a coin
- `DELETE /asset-management/coins/:id` - Delete a coin

### Chains
- `POST /asset-management/chains` - Create a new chain
- `GET /asset-management/chains` - Get all chains with pagination
- `GET /asset-management/chains/:id` - Get a specific chain by ID
- `PUT /asset-management/chains/:id` - Update a chain
- `DELETE /asset-management/chains/:id` - Delete a chain

### Coin-Chains
- `POST /asset-management/coin-chains` - Create a new coin-chain relationship
- `GET /asset-management/coin-chains` - Get all coin-chain relationships with pagination
- `GET /asset-management/coin-chains/:id` - Get a specific coin-chain relationship by ID
- `PUT /asset-management/coin-chains/:id` - Update a coin-chain relationship
- `DELETE /asset-management/coin-chains/:id` - Delete a coin-chain relationship

## DTOs

### Coins
- `CreateCoinDto` - Data transfer object for creating coins
- `UpdateCoinDto` - Data transfer object for updating coins
- `CoinDto` - Data transfer object for coin responses

### Chains
- `CreateChainDto` - Data transfer object for creating chains
- `UpdateChainDto` - Data transfer object for updating chains
- `ChainDto` - Data transfer object for chain responses

### Coin-Chains
- `CreateCoinChainDto` - Data transfer object for creating coin-chain relationships
- `UpdateCoinChainDto` - Data transfer object for updating coin-chain relationships
- `CoinChainDto` - Data transfer object for coin-chain relationship responses

## Services

- `CoinsService` - Business logic for coin management
- `ChainService` - Business logic for chain management
- `CoinChainsService` - Business logic for coin-chain relationship management

## Controllers

- `CoinsController` - REST API endpoints for coin management
- `ChainController` - REST API endpoints for chain management
- `CoinChainsController` - REST API endpoints for coin-chain relationship management