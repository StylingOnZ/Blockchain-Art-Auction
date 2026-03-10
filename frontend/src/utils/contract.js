import { ethers } from 'ethers';
import ArtAuctionABI from '../contracts/ArtAuction.json';
import contractAddress from '../contracts/contract-address.json';

export const getContract = (signerOrProvider) => {
  return new ethers.Contract(
    contractAddress.ArtAuction,
    ArtAuctionABI.abi,
    signerOrProvider
  );
};

export const createAuction = async (signer, artTokenURI, startPrice, durationInMinutes) => {
  try {
    const contract = getContract(signer);
    const tx = await contract.createAuction(
      artTokenURI,
      ethers.parseEther(startPrice.toString()),
      durationInMinutes
    );
    const receipt = await tx.wait();
    
    // Get auction ID from event
    const event = receipt.logs.find(log => {
      try {
        const parsed = contract.interface.parseLog(log);
        return parsed.name === 'AuctionCreated';
      } catch {
        return false;
      }
    });
    
    if (event) {
      const parsed = contract.interface.parseLog(event);
      return Number(parsed.args.auctionId);
    }
    
    return null;
  } catch (error) {
    console.error('Error creating auction:', error);
    throw error;
  }
};

export const placeBid = async (signer, auctionId, bidAmount) => {
  try {
    const contract = getContract(signer);
    const tx = await contract.placeBid(auctionId, {
      value: ethers.parseEther(bidAmount.toString())
    });
    await tx.wait();
    return true;
  } catch (error) {
    console.error('Error placing bid:', error);
    throw error;
  }
};

export const endAuction = async (signer, auctionId) => {
  try {
    const contract = getContract(signer);
    const tx = await contract.endAuction(auctionId);
    await tx.wait();
    return true;
  } catch (error) {
    console.error('Error ending auction:', error);
    throw error;
  }
};

export const withdrawBid = async (signer, auctionId) => {
  try {
    const contract = getContract(signer);
    const tx = await contract.withdrawBid(auctionId);
    await tx.wait();
    return true;
  } catch (error) {
    console.error('Error withdrawing bid:', error);
    throw error;
  }
};

export const getAuction = async (provider, auctionId) => {
  try {
    const contract = getContract(provider);
    const auction = await contract.getAuction(auctionId);
    return {
      auctionId: Number(auction.auctionId),
      seller: auction.seller,
      artTokenURI: auction.artTokenURI,
      startPrice: ethers.formatEther(auction.startPrice),
      highestBid: ethers.formatEther(auction.highestBid),
      highestBidder: auction.highestBidder,
      endTime: Number(auction.endTime),
      ended: auction.ended,
      active: auction.active
    };
  } catch (error) {
    console.error('Error getting auction:', error);
    throw error;
  }
};

export const getAllActiveAuctions = async (provider) => {
  try {
    const contract = getContract(provider);
    const auctions = await contract.getAllActiveAuctions();
    return auctions.map(auction => ({
      auctionId: Number(auction.auctionId),
      seller: auction.seller,
      artTokenURI: auction.artTokenURI,
      startPrice: ethers.formatEther(auction.startPrice),
      highestBid: ethers.formatEther(auction.highestBid),
      highestBidder: auction.highestBidder,
      endTime: Number(auction.endTime),
      ended: auction.ended,
      active: auction.active
    }));
  } catch (error) {
    console.error('Error getting active auctions:', error);
    throw error;
  }
};

export const getAuctionsBySeller = async (provider, sellerAddress) => {
  try {
    const contract = getContract(provider);
    const auctions = await contract.getAuctionsBySeller(sellerAddress);
    return auctions.map(auction => ({
      auctionId: Number(auction.auctionId),
      seller: auction.seller,
      artTokenURI: auction.artTokenURI,
      startPrice: ethers.formatEther(auction.startPrice),
      highestBid: ethers.formatEther(auction.highestBid),
      highestBidder: auction.highestBidder,
      endTime: Number(auction.endTime),
      ended: auction.ended,
      active: auction.active
    }));
  } catch (error) {
    console.error('Error getting seller auctions:', error);
    throw error;
  }
};

export const updateAuction = async (signer, auctionId, newTokenURI) => {
  try {
    const contract = getContract(signer);
    const tx = await contract.updateAuction(auctionId, newTokenURI);
    await tx.wait();
    return tx.hash;
  } catch (error) {
    console.error('Error updating auction:', error);
    throw error;
  }
};

export const extendAuctionTime = async (signer, auctionId, additionalMinutes) => {
  try {
    const contract = getContract(signer);
    const tx = await contract.extendAuctionTime(auctionId, additionalMinutes);
    await tx.wait();
    return tx.hash;
  } catch (error) {
    console.error('Error extending auction time:', error);
    throw error;
  }
};

export const getBidHistory = async (provider, auctionId) => {
  try {
    const contract = getContract(provider);
    const bids = await contract.getBidHistory(auctionId);
    return bids.map(bid => ({
      bidder: bid.bidder,
      amount: ethers.formatEther(bid.amount),
      timestamp: Number(bid.timestamp)
    }));
  } catch (error) {
    console.error('Error getting bid history:', error);
    throw error;
  }
};

export const getBidCount = async (provider, auctionId) => {
  try {
    const contract = getContract(provider);
    const count = await contract.getBidCount(auctionId);
    return Number(count);
  } catch (error) {
    console.error('Error getting bid count:', error);
    return 0;
  }
};
