// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract ArtAuction is ReentrancyGuard, Ownable {
    constructor() Ownable(msg.sender) {}
    
    struct Bid {
        address bidder;
        uint256 amount;
        uint256 timestamp;
    }
    
    struct Auction {
        uint256 auctionId;
        address seller;
        string artTokenURI;
        uint256 startPrice;
        uint256 highestBid;
        address highestBidder;
        uint256 endTime;
        bool ended;
        bool active;
    }

    uint256 public auctionCounter;
    mapping(uint256 => Auction) public auctions;
    mapping(uint256 => mapping(address => uint256)) public pendingReturns;
    mapping(uint256 => Bid[]) public bidHistory;

    event AuctionCreated(
        uint256 indexed auctionId,
        address indexed seller,
        string artTokenURI,
        uint256 startPrice,
        uint256 endTime
    );

    event BidPlaced(
        uint256 indexed auctionId,
        address indexed bidder,
        uint256 amount
    );

    event AuctionEnded(
        uint256 indexed auctionId,
        address indexed winner,
        uint256 winningAmount
    );

    event AuctionUpdated(
        uint256 indexed auctionId,
        string newArtTokenURI
    );

    event AuctionTimeExtended(
        uint256 indexed auctionId,
        uint256 newEndTime
    );

    function createAuction(
        string memory _artTokenURI,
        uint256 _startPrice,
        uint256 _durationInMinutes
    ) external returns (uint256) {
        require(bytes(_artTokenURI).length > 0, "Art token URI cannot be empty");
        require(_startPrice > 0, "Start price must be greater than 0");
        require(_durationInMinutes > 0, "Duration must be greater than 0");

        auctionCounter++;
        uint256 endTime = block.timestamp + (_durationInMinutes * 1 minutes);

        auctions[auctionCounter] = Auction({
            auctionId: auctionCounter,
            seller: msg.sender,
            artTokenURI: _artTokenURI,
            startPrice: _startPrice,
            highestBid: 0,
            highestBidder: address(0),
            endTime: endTime,
            ended: false,
            active: true
        });

        emit AuctionCreated(auctionCounter, msg.sender, _artTokenURI, _startPrice, endTime);
        return auctionCounter;
    }

    function placeBid(uint256 _auctionId) external payable nonReentrant {
        Auction storage auction = auctions[_auctionId];
        require(auction.active, "Auction is not active");
        require(!auction.ended, "Auction has already ended");
        require(block.timestamp < auction.endTime, "Auction has ended");   
        require(msg.sender != auction.highestBidder, "You are already the highest bidder. Wait for another bid.");
        require(msg.value >= auction.startPrice, "Bid must be at least start price");
        require(msg.value > auction.highestBid, "Bid must be higher than current highest bid");

        if (auction.highestBidder != address(0)) {
            pendingReturns[_auctionId][auction.highestBidder] += auction.highestBid;
        }

        auction.highestBid = msg.value;
        auction.highestBidder = msg.sender;

        // Add to bid history
        bidHistory[_auctionId].push(Bid({
            bidder: msg.sender,
            amount: msg.value,
            timestamp: block.timestamp
        }));

        emit BidPlaced(_auctionId, msg.sender, msg.value);
    }

    function endAuction(uint256 _auctionId) external nonReentrant {
        Auction storage auction = auctions[_auctionId];
        require(auction.active, "Auction is not active");
        require(!auction.ended, "Auction has already ended");
        require(block.timestamp >= auction.endTime, "Auction has not ended yet");

        auction.ended = true;
        auction.active = false;

        if (auction.highestBidder != address(0)) {
            payable(auction.seller).transfer(auction.highestBid);
            emit AuctionEnded(_auctionId, auction.highestBidder, auction.highestBid);
        } else {
            emit AuctionEnded(_auctionId, address(0), 0);
        }
    }

    function withdrawBid(uint256 _auctionId) external nonReentrant {
        uint256 amount = pendingReturns[_auctionId][msg.sender];
        require(amount > 0, "No funds to withdraw");

        pendingReturns[_auctionId][msg.sender] = 0;
        payable(msg.sender).transfer(amount);
    }

    function getAuction(uint256 _auctionId) external view returns (Auction memory) {
        return auctions[_auctionId];
    }

    function getAllActiveAuctions() external view returns (Auction[] memory) {
        uint256 activeCount = 0;
        for (uint256 i = 1; i <= auctionCounter; i++) {
            if (auctions[i].active && !auctions[i].ended) {
                activeCount++;
            }
        }

        Auction[] memory activeAuctions = new Auction[](activeCount);
        uint256 index = 0;
        for (uint256 i = 1; i <= auctionCounter; i++) {
            if (auctions[i].active && !auctions[i].ended) {
                activeAuctions[index] = auctions[i];
                index++;
            }
        }

        return activeAuctions;
    }

    function getAuctionsBySeller(address _seller) external view returns (Auction[] memory) {
        uint256 sellerCount = 0;
        for (uint256 i = 1; i <= auctionCounter; i++) {
            if (auctions[i].seller == _seller) {
                sellerCount++;
            }
        }

        Auction[] memory sellerAuctions = new Auction[](sellerCount);
        uint256 index = 0;
        for (uint256 i = 1; i <= auctionCounter; i++) {
            if (auctions[i].seller == _seller) {
                sellerAuctions[index] = auctions[i];
                index++;
            }
        }

        return sellerAuctions;
    }

    // Update auction metadata (only seller can update, only if no bids yet)
    function updateAuction(
        uint256 _auctionId,
        string memory _newArtTokenURI
    ) external {
        Auction storage auction = auctions[_auctionId];
        require(auction.active, "Auction is not active");
        require(auction.seller == msg.sender, "Only seller can update");
        require(auction.highestBid == 0, "Cannot update after bids placed");
        require(!auction.ended, "Auction has ended");
        require(bytes(_newArtTokenURI).length > 0, "Art token URI cannot be empty");

        auction.artTokenURI = _newArtTokenURI;
        emit AuctionUpdated(_auctionId, _newArtTokenURI);
    }

    // Extend auction time (only seller can extend, only if auction is still active)
    function extendAuctionTime(
        uint256 _auctionId,
        uint256 _additionalMinutes
    ) external {
        Auction storage auction = auctions[_auctionId];
        require(auction.active, "Auction is not active");
        require(auction.seller == msg.sender, "Only seller can extend");
        require(!auction.ended, "Auction has ended");
        require(_additionalMinutes > 0, "Additional time must be greater than 0");
        require(block.timestamp < auction.endTime, "Auction time already expired");

        auction.endTime += _additionalMinutes * 1 minutes;
        emit AuctionTimeExtended(_auctionId, auction.endTime);
    }

    // Get bid history for an auction
    function getBidHistory(uint256 _auctionId) external view returns (Bid[] memory) {
        return bidHistory[_auctionId];
    }

    // Get bid count for an auction
    function getBidCount(uint256 _auctionId) external view returns (uint256) {
        return bidHistory[_auctionId].length;
    }
}
