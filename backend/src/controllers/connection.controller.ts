import { createAuthRouter } from '../utils/router';
import { getConnectionRequestsRoute, handleConnectionRequestRoute, requestConnectionRoute } from '../routes/connection.route';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
export const connectionRouter = createAuthRouter();

connectionRouter.openapi(getConnectionRequestsRoute, async (c) => {
  try {
      const { user_id } = c.req.param();

      const connectionRequests = await prisma.connectionRequest.findMany({
          where: { toId: BigInt(user_id) },
          include: {
              From: true,
          },
      });

      return c.json({
          success: true,
          message: 'Connection requests fetched successfully',
          body: connectionRequests.map(request => ({
              fromId: request.fromId.toString(),
              fromName: request.From.fullName,
              fromUsername: request.From.username,
              createdAt: request.createdAt.toISOString(),
          })),
      }, 200);
  } catch (error) {
      console.error('Connection requests fetch error:', error);
      return c.json({
          success: false,
          message: 'Internal server error',
          body: {},
      }, 500);
  }
});

connectionRouter.openapi(handleConnectionRequestRoute, async (c) => {
  try {
      const { user_id, action } = c.req.param();
      const { fromId } = await c.req.json<{ fromId: string }>();

      const fromIdBigInt = BigInt(fromId);
      const userIdBigInt = BigInt(user_id);

      const connectionRequest = await prisma.connectionRequest.findUnique({
          where: {
              fromId_toId: {
                  fromId: fromIdBigInt,
                  toId: userIdBigInt,
              },
          },
      });

      if (!connectionRequest) {
          return c.json({
              success: false,
              message: 'Connection request not found',
          }, 404);
      }

      if (action === 'accept') {
          await prisma.connection.create({
              data: {
                  fromId: fromIdBigInt,
                  toId: userIdBigInt,
                  createdAt: new Date(),
              },
          });
          await prisma.connectionRequest.delete({
              where: {
                  fromId_toId: {
                      fromId: fromIdBigInt,
                      toId: userIdBigInt,
                  },
              },
          });
          return c.json({
              success: true,
              message: 'Connection request accepted',
          }, 200);
      } else if (action === 'reject') {
          await prisma.connectionRequest.delete({
              where: {
                  fromId_toId: {
                      fromId: fromIdBigInt,
                      toId: userIdBigInt,
                  },
              },
          });
          return c.json({
              success: true,
              message: 'Connection request rejected',
          }, 200);
      } else {
          return c.json({
              success: false,
              message: 'Invalid action',
          }, 400);
      }
  } catch (error) {
      console.error('Handle connection request error:', error);
      return c.json({
          success: false,
          message: 'Internal server error',
          body: {},
      }, 500);
  }
});

connectionRouter.openapi(requestConnectionRoute, async(c) => {
  try {
      const { user_id } = c.req.param();
      const requester = c.get('user');
      const fromId = BigInt(requester.userId);
      const toId = BigInt(user_id);

      const existingRequest = await prisma.connectionRequest.findUnique({
          where: {
              fromId_toId: {
                  fromId,
                  toId,
              },
          },
      });

      if (existingRequest) {
          return c.json({
              success: false,
              message: 'Connection request already exists',
              body: {},
          }, 400);
      }

      await prisma.connectionRequest.create({
          data: {
              fromId,
              toId,
              createdAt: new Date(),
          },
      });

      return c.json({
          success: true,
          message: 'Connection request sent',
          body: {},
      }, 200);
  } catch (error) {
      console.error('Request connection error:', error);
      return c.json({
          success: false,
          message: 'Internal server error',
          body: {},
      }, 500);
  }
});